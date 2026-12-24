import { requireAdmin } from "@/lib/admin-auth";
import { getSettings } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { cleanMultiline, cleanText, isEmail } from "@/lib/validation";

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  return Response.json(await getSettings());
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Invalid settings." }, { status: 400 });

  const businessName = cleanText(body.businessName, 80);
  const tagline = cleanText(body.tagline, 140);
  const phone = cleanText(body.phone, 30);
  const whatsapp = cleanText(body.whatsapp, 20).replace(/\D/g, "");
  if (businessName.length < 2 || tagline.length < 4 || phone.length < 7 || whatsapp.length < 9) {
    return Response.json({ error: "Add the business name, tagline and contact numbers." }, { status: 400 });
  }

  const invoiceFromEmail = cleanText(body.invoiceFromEmail, 120).toLowerCase();
  const invoiceFromName = cleanText(body.invoiceFromName, 80);
  if (!isEmail(invoiceFromEmail) || invoiceFromName.length < 2) {
    return Response.json({ error: "Add the invoice sender name and email." }, { status: 400 });
  }

  await sql(
    `update settings set
      business_name = $1, tagline = $2, about = $3, difference = $4, phone = $5, phone_alt = $6,
      whatsapp = $7, email = $8, address = $9, directions = $10, map_lat = $11, map_lng = $12,
      hours = $13, quotation_terms = $14, bank_name = $15, account_name = $16, account_number = $17,
      branch_code = $18, account_type = $19, banking_note = $20,
      invoice_from_email = $21, invoice_from_name = $22, updated_at = now()
     where id = 1`,
    [
      businessName,
      tagline,
      cleanMultiline(body.about, 1200),
      cleanMultiline(body.difference, 800),
      phone,
      cleanText(body.phoneAlt, 30),
      whatsapp,
      cleanText(body.email, 120),
      cleanText(body.address, 200),
      cleanMultiline(body.directions, 400),
      Number(body.mapLat) || -24.758479,
      Number(body.mapLng) || 29.853594,
      cleanMultiline(body.hours, 300),
      cleanMultiline(body.quotationTerms, 2000),
      cleanText(body.bankName, 80),
      cleanText(body.accountName, 80),
      cleanText(body.accountNumber, 40),
      cleanText(body.branchCode, 20),
      cleanText(body.accountType, 40),
      cleanMultiline(body.bankingNote, 400),
      invoiceFromEmail,
      invoiceFromName,
    ],
  );
  return Response.json({ ok: true });
}
