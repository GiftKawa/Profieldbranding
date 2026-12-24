import { requireAdmin } from "@/lib/admin-auth";
import { getServiceById, getServices } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { cleanMultiline, cleanText, isImagePath, slugify } from "@/lib/validation";

type SizeInput = { label?: unknown; priceDelta?: unknown };
type ChoiceInput = { label?: unknown; priceDelta?: unknown; askQuantity?: unknown; sizes?: SizeInput[] };
type QuestionInput = {
  prompt?: unknown;
  helpText?: unknown;
  answerKind?: unknown;
  choices?: ChoiceInput[];
};

function answerKind(value: unknown): "single" | "quantity" | "multi" {
  if (value === "quantity" || value === "multi") return value;
  return "single";
}

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id"));
  if (Number.isInteger(id) && id > 0) {
    const service = await getServiceById(id, false);
    if (!service) return Response.json({ error: "Service not found." }, { status: 404 });
    return Response.json(service);
  }
  return Response.json(await getServices({ publishedOnly: false }));
}

async function saveQuestions(serviceId: number, questions: QuestionInput[]) {
  await sql("delete from service_questions where service_id = $1", [serviceId]);
  for (const [index, question] of questions.slice(0, 8).entries()) {
    const prompt = cleanText(question.prompt, 80);
    if (!prompt) continue;
    const kind = answerKind(question.answerKind);
    const inserted = await sql<{ id: number }>(
      `insert into service_questions (service_id, prompt, help_text, sort_order, answer_kind)
       values ($1,$2,$3,$4,$5) returning id`,
      [serviceId, prompt, cleanText(question.helpText, 160), index + 1, kind],
    );
    const questionId = inserted[0].id;
    if (kind === "quantity") continue;
    const choices = Array.isArray(question.choices) ? question.choices.slice(0, 12) : [];
    for (const [choiceIndex, choice] of choices.entries()) {
      const label = cleanText(choice.label, 80);
      if (!label) continue;
      const price = Number(choice.priceDelta);
      const saved = await sql<{ id: number }>(
        `insert into service_choices (question_id, label, price_delta, sort_order, ask_quantity)
         values ($1,$2,$3,$4,$5) returning id`,
        [questionId, label, Number.isFinite(price) ? price : 0, choiceIndex + 1, Boolean(choice.askQuantity) || kind === "multi"],
      );
      const sizes = Array.isArray(choice.sizes) ? choice.sizes.slice(0, 8) : [];
      for (const [sizeIndex, size] of sizes.entries()) {
        const sizeLabel = cleanText(size.label, 80);
        if (!sizeLabel) continue;
        const sizePrice = Number(size.priceDelta);
        await sql(
          `insert into service_choice_sizes (choice_id, label, price_delta, sort_order) values ($1,$2,$3,$4)`,
          [saved[0].id, sizeLabel, Number.isFinite(sizePrice) ? sizePrice : 0, sizeIndex + 1],
        );
      }
    }
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Invalid service." }, { status: 400 });

  const name = cleanText(body.name, 80);
  const slug = slugify(cleanText(body.slug, 80) || name);
  const description = cleanMultiline(body.description, 800);
  const imagePath = cleanText(body.imagePath, 120);
  const categoryId = Number(body.categoryId);
  const quoteMode = body.quoteMode === "instant" ? "instant" : "enquiry";
  const basePrice = Number(body.basePrice);
  if (name.length < 2 || !slug || description.length < 8 || !isImagePath(imagePath) || !Number.isInteger(categoryId)) {
    return Response.json({ error: "Add the service name, description, category and image." }, { status: 400 });
  }

  const rows = await sql<{ id: number }>(
    `insert into services (category_id, slug, name, description, image_path, quote_mode, base_price, published, sort_order)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
    [
      categoryId,
      slug,
      name,
      description,
      imagePath,
      quoteMode,
      Number.isFinite(basePrice) ? basePrice : 0,
      Boolean(body.published),
      Number(body.sortOrder) || 0,
    ],
  );
  const questions = Array.isArray(body.questions) ? (body.questions as QuestionInput[]) : [];
  await saveQuestions(rows[0].id, questions);
  return Response.json({ id: rows[0].id });
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!body || !Number.isInteger(id)) return Response.json({ error: "Invalid service." }, { status: 400 });

  const name = cleanText(body.name, 80);
  const slug = slugify(cleanText(body.slug, 80) || name);
  const description = cleanMultiline(body.description, 800);
  const imagePath = cleanText(body.imagePath, 120);
  const categoryId = Number(body.categoryId);
  const quoteMode = body.quoteMode === "instant" ? "instant" : "enquiry";
  const basePrice = Number(body.basePrice);
  if (name.length < 2 || !slug || description.length < 8 || !isImagePath(imagePath) || !Number.isInteger(categoryId)) {
    return Response.json({ error: "Add the service name, description, category and image." }, { status: 400 });
  }

  await sql(
    `update services set category_id = $2, slug = $3, name = $4, description = $5, image_path = $6,
      quote_mode = $7, base_price = $8, published = $9, sort_order = $10 where id = $1`,
    [
      id,
      categoryId,
      slug,
      name,
      description,
      imagePath,
      quoteMode,
      Number.isFinite(basePrice) ? basePrice : 0,
      Boolean(body.published),
      Number(body.sortOrder) || 0,
    ],
  );
  const questions = Array.isArray(body.questions) ? (body.questions as QuestionInput[]) : [];
  await saveQuestions(id, questions);
  return Response.json({ ok: true });
}
