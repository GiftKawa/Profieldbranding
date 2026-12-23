import { requireAdmin } from "@/lib/admin-auth";
import { getCategories } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { cleanText, isImagePath, slugify } from "@/lib/validation";

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  return Response.json(await getCategories(false));
}

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Invalid category." }, { status: 400 });

  const name = cleanText(body.name, 60);
  const summary = cleanText(body.summary, 160);
  const imagePath = cleanText(body.imagePath, 120);
  const slug = slugify(cleanText(body.slug, 60) || name);
  const published = Boolean(body.published);
  const sortOrder = Number(body.sortOrder) || 0;
  if (name.length < 2 || !slug || !isImagePath(imagePath)) {
    return Response.json({ error: "Add a category name and image." }, { status: 400 });
  }

  const rows = await sql(
    `insert into categories (slug, name, summary, image_path, sort_order, published)
     values ($1,$2,$3,$4,$5,$6) returning id`,
    [slug, name, summary, imagePath, sortOrder, published],
  );
  return Response.json(rows[0]);
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!body || !Number.isInteger(id)) return Response.json({ error: "Invalid category." }, { status: 400 });

  const name = cleanText(body.name, 60);
  const summary = cleanText(body.summary, 160);
  const imagePath = cleanText(body.imagePath, 120);
  const slug = slugify(cleanText(body.slug, 60) || name);
  if (name.length < 2 || !slug || !isImagePath(imagePath)) {
    return Response.json({ error: "Add a category name and image." }, { status: 400 });
  }

  await sql(
    `update categories set slug = $2, name = $3, summary = $4, image_path = $5, sort_order = $6, published = $7
     where id = $1`,
    [id, slug, name, summary, imagePath, Number(body.sortOrder) || 0, Boolean(body.published)],
  );
  return Response.json({ ok: true });
}
