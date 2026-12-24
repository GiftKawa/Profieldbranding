import { requireStaff } from "@/lib/admin-auth";
import { readStaffSession } from "@/lib/staff-auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const session = await readStaffSession(request.headers);
  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: "Choose a quotation." }, { status: 400 });
  const rows = await sql<{ accepted_at: string }>(
    `update quotations
     set accepted_at = now(), accepted_by = $2
     where id = $1 and accepted_at is null
     returning accepted_at::text as accepted_at`,
    [id, session.email],
  );
  if (rows[0]) return Response.json({ ok: true, acceptedAt: rows[0].accepted_at });
  const existing = await sql<{ id: number }>("select id from quotations where id = $1", [id]);
  if (!existing[0]) return Response.json({ error: "Quotation not found." }, { status: 404 });
  return Response.json({ ok: true });
}
