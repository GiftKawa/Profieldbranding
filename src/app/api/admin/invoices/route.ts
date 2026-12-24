import { randomUUID } from "node:crypto";
import { requireStaff } from "@/lib/admin-auth";
import { getInvoiceByQuotation, getQuotationById } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { quotationLines } from "@/lib/quotation";
import { readStaffSession } from "@/lib/staff-auth";

export async function POST(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const session = await readStaffSession(request.headers);
  const body = (await request.json().catch(() => null)) as { quotationId?: unknown } | null;
  const quotationId = Number(body?.quotationId);
  if (!Number.isInteger(quotationId) || quotationId < 1) {
    return Response.json({ error: "Choose a quotation." }, { status: 400 });
  }

  const quote = await getQuotationById(quotationId);
  if (!quote) return Response.json({ error: "Quotation not found." }, { status: 404 });
  if (!quote.accepted_at) {
    return Response.json({ error: "Accept the quotation before preparing an invoice." }, { status: 400 });
  }

  const existing = await getInvoiceByQuotation(quote.id);
  if (existing) return Response.json({ ok: true, id: existing.id });

  const year = new Date().getFullYear();
  const countRows = await sql<{ count: string }>(
    "select count(*)::text as count from invoices where invoice_number like $1",
    [`INV-${year}-%`],
  );
  const next = String(Number(countRows[0]?.count ?? "0") + 1).padStart(4, "0");
  const invoiceNumber = `INV-${year}-${next}`;
  const token = randomUUID();
  const lines = quotationLines(quote);

  try {
    const rows = await sql<{ id: number }>(
      `insert into invoices (
         public_token, invoice_number, quotation_id, quote_number, customer_name, customer_phone,
         customer_email, items, total, notes, terms, created_by
       ) values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11, $12)
       returning id`,
      [
        token,
        invoiceNumber,
        quote.id,
        quote.quote_number,
        quote.customer_name,
        quote.customer_phone,
        quote.customer_email,
        JSON.stringify(lines),
        quote.total,
        quote.notes,
        quote.terms,
        session.email,
      ],
    );
    return Response.json({ ok: true, id: rows[0].id });
  } catch {
    const again = await getInvoiceByQuotation(quote.id);
    if (again) return Response.json({ ok: true, id: again.id });
    return Response.json({ error: "Could not prepare that invoice." }, { status: 500 });
  }
}
