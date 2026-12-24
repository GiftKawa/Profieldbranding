import { sql } from "@/lib/db";
import { addNotification } from "@/lib/notifications";

const TOKEN = /^[0-9a-f-]{36}$/i;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { token?: unknown; acceptedTerms?: unknown } | null;
  const token = typeof body?.token === "string" ? body.token : "";
  if (!TOKEN.test(token)) return Response.json({ error: "Quotation not found." }, { status: 404 });
  if (body?.acceptedTerms !== true) {
    return Response.json({ error: "Accept the quotation terms to continue." }, { status: 400 });
  }

  const rows = await sql<{ quote_number: string; customer_name: string; accepted_at: string }>(
    `update quotations
     set accepted_at = now(), accepted_by = 'customer'
     where public_token = $1 and accepted_at is null
     returning quote_number, customer_name, accepted_at::text as accepted_at`,
    [token],
  );
  if (rows[0]) {
    await addNotification(
      "quotation_accepted",
      "Quotation accepted",
      `${rows[0].quote_number} · ${rows[0].customer_name}`,
      "/admin/quotations",
    );
    return Response.json({ ok: true, acceptedAt: rows[0].accepted_at });
  }
  const existing = await sql<{ accepted_at: string | null }>(
    "select accepted_at::text as accepted_at from quotations where public_token = $1",
    [token],
  );
  if (!existing[0]) return Response.json({ error: "Quotation not found." }, { status: 404 });
  return Response.json({ ok: true, acceptedAt: existing[0].accepted_at });
}
