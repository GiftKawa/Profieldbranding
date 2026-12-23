import { requireAdmin } from "@/lib/admin-auth";
import { getEnquiries } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { cleanMultiline } from "@/lib/validation";

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  return Response.json(await getEnquiries());
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = Number(body?.id);
  const response = cleanMultiline(body?.response, 1200);
  if (!body || !Number.isInteger(id) || response.length < 2) {
    return Response.json({ error: "Write a response before saving." }, { status: 400 });
  }
  await sql(`update enquiries set response = $2, status = 'responded' where id = $1`, [id, response]);
  return Response.json({ ok: true });
}
