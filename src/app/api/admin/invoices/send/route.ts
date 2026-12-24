import { requireStaff } from "@/lib/admin-auth";
import { getInvoiceById, getSettings } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { sendInvoiceEmail } from "@/lib/invoice-mail";
import { readStaffSession } from "@/lib/staff-auth";
import { cleanText, isEmail } from "@/lib/validation";

export async function POST(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const session = await readStaffSession(request.headers);
  const body = (await request.json().catch(() => null)) as { id?: unknown; email?: unknown } | null;
  const id = Number(body?.id);
  const email = cleanText(body?.email, 120).toLowerCase();
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: "Choose an invoice." }, { status: 400 });
  if (!isEmail(email)) return Response.json({ error: "Enter the email address that should receive the invoice." }, { status: 400 });

  const [invoice, settings] = await Promise.all([getInvoiceById(id), getSettings()]);
  if (!invoice) return Response.json({ error: "Invoice not found." }, { status: 404 });

  const origin = new URL(request.url).origin;
  const viewUrl = `${origin}/invoices/${invoice.public_token}`;
  try {
    await sendInvoiceEmail({ invoice, settings, to: email, viewUrl });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Resend key") || message.includes("profieldbranding.co.za")) {
      return Response.json({ error: message }, { status: 503 });
    }
    return Response.json({ error: "Could not send that invoice email." }, { status: 502 });
  }

  await sql(
    `update invoices
     set sent_to = $2, sent_at = now(), sent_by = $3, customer_email = $2
     where id = $1`,
    [id, email, session.email],
  );
  return Response.json({ ok: true, sentTo: email });
}
