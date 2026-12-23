import { requireAdmin } from "@/lib/admin-auth";
import { getPortfolio } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { cleanText, isImagePath } from "@/lib/validation";

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  return Response.json(await getPortfolio(false));
}

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Invalid portfolio item." }, { status: 400 });
  const title = cleanText(body.title, 80);
  const imagePath = cleanText(body.imagePath, 120);
  const categoryId = Number(body.categoryId);
  if (title.length < 2 || !isImagePath(imagePath) || !Number.isInteger(categoryId)) {
    return Response.json({ error: "Add a title, category and photo." }, { status: 400 });
  }
  const rows = await sql<{ id: number }>(
    `insert into portfolio_items (category_id, title, image_path, published, sort_order)
     values ($1,$2,$3,$4,$5) returning id`,
    [categoryId, title, imagePath, Boolean(body.published), Number(body.sortOrder) || 0],
  );
  return Response.json({ id: rows[0].id });
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!body || !Number.isInteger(id)) return Response.json({ error: "Invalid portfolio item." }, { status: 400 });
  const title = cleanText(body.title, 80);
  const imagePath = cleanText(body.imagePath, 120);
  const categoryId = Number(body.categoryId);
  if (title.length < 2 || !isImagePath(imagePath) || !Number.isInteger(categoryId)) {
    return Response.json({ error: "Add a title, category and photo." }, { status: 400 });
  }
  await sql(
    `update portfolio_items set category_id = $2, title = $3, image_path = $4, published = $5, sort_order = $6
     where id = $1`,
    [id, categoryId, title, imagePath, Boolean(body.published), Number(body.sortOrder) || 0],
  );
  return Response.json({ ok: true });
}
