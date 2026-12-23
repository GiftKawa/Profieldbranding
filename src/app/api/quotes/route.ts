import { randomUUID } from "node:crypto";
import { getServiceById, getSettings } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { calculateQuote } from "@/lib/pricing";
import { cleanMultiline, cleanText, isPhone } from "@/lib/validation";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Send the quotation details as JSON." }, { status: 400 });

  const serviceId = Number(body.serviceId);
  const choiceIds = Array.isArray(body.choiceIds) ? body.choiceIds.map(Number).filter(Number.isInteger) : [];
  const customerName = cleanText(body.customerName, 80);
  const customerPhone = cleanText(body.customerPhone, 30);
  const customerEmail = cleanText(body.customerEmail, 120);
  const notes = cleanMultiline(body.notes, 500);

  if (!Number.isInteger(serviceId) || serviceId < 1) {
    return Response.json({ error: "Choose a service." }, { status: 400 });
  }
  if (customerName.length < 2 || !isPhone(customerPhone)) {
    return Response.json({ error: "Enter your name and a phone number." }, { status: 400 });
  }
  if (choiceIds.length > 20) {
    return Response.json({ error: "Too many options were selected." }, { status: 400 });
  }

  const service = await getServiceById(serviceId, true);
  if (!service || service.quote_mode !== "instant") {
    return Response.json({ error: "That service is not available for an instant quote." }, { status: 400 });
  }

  let priced;
  try {
    priced = calculateQuote(service, choiceIds);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Check the selected options." }, { status: 400 });
  }

  const settings = await getSettings();
  const token = randomUUID();
  const year = new Date().getFullYear();
  const countRows = await sql<{ count: string }>(
    "select count(*)::text as count from quotations where quote_number like $1",
    [`PF-${year}-%`],
  );
  const next = String(Number(countRows[0]?.count ?? 0) + 1).padStart(4, "0");
  const quoteNumber = `PF-${year}-${next}`;

  await sql(
    `insert into quotations (
      public_token, quote_number, service_id, service_name, category_name, selections, total,
      customer_name, customer_phone, customer_email, notes, terms
    ) values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12)`,
    [
      token,
      quoteNumber,
      service.id,
      service.name,
      service.category_name,
      JSON.stringify(priced.selections),
      priced.total,
      customerName,
      customerPhone,
      customerEmail,
      notes,
      settings.quotation_terms,
    ],
  );

  return Response.json({ token, quoteNumber, total: priced.total });
}
