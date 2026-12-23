import { sql } from "@/lib/db";

const TOKEN = /^[0-9a-f-]{36}$/i;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { token?: unknown; acceptedTerms?: unknown } | null;
  const token = typeof body?.token === "string" ? body.token : "";
  if (!TOKEN.test(token)) return Response.json({ error: "Quotation not found." }, { status: 404 });
  if (body?.acceptedTerms !== true) {
    return Response.json({ error: "Accept the quotation terms to continue." }, { status: 400 });
  }

  const rows = await sql<{ public_token: string; accepted_at: string | null }>(
    `update quotations
     set accepted_at = coalesce(accepted_at, now())
     where public_token = $1
     returning public_token, accepted_at::text as accepted_at`,
    [token],
  );
  if (!rows[0]) return Response.json({ error: "Quotation not found." }, { status: 404 });
  return Response.json({ ok: true, acceptedAt: rows[0].accepted_at });
}
