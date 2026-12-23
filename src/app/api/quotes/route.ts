import { randomUUID } from "node:crypto";
import { getServices, getSettings } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { priceQuoteItems, type QuoteSelection } from "@/lib/pricing";
import { cleanMultiline, cleanText, isPhone } from "@/lib/validation";

type QuoteItemInput = { serviceId?: unknown; choiceIds?: unknown };

function readItems(body: Record<string, unknown>): { serviceId: number; choiceIds: number[] }[] {
  if (Array.isArray(body.items)) {
    return body.items.map((item) => {
      const entry = item as QuoteItemInput;
      return {
        serviceId: Number(entry.serviceId),
        choiceIds: Array.isArray(entry.choiceIds) ? entry.choiceIds.map(Number).filter(Number.isInteger) : [],
      };
    });
  }

  const serviceId = Number(body.serviceId);
  const choiceIds = Array.isArray(body.choiceIds) ? body.choiceIds.map(Number).filter(Number.isInteger) : [];
  return Number.isInteger(serviceId) && serviceId > 0 ? [{ serviceId, choiceIds }] : [];
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Send the quotation details as JSON." }, { status: 400 });

  const items = readItems(body);
  const customerName = cleanText(body.customerName, 80);
  const customerPhone = cleanText(body.customerPhone, 30);
  const customerEmail = cleanText(body.customerEmail, 120);
  const notes = cleanMultiline(body.notes, 500);

  if (items.length < 1 || items.some((item) => !Number.isInteger(item.serviceId) || item.serviceId < 1)) {
    return Response.json({ error: "Choose at least one item." }, { status: 400 });
  }
  if (customerName.length < 2 || !isPhone(customerPhone)) {
    return Response.json({ error: "Enter your name and a phone number." }, { status: 400 });
  }
  if (items.some((item) => item.choiceIds.length > 20)) {
    return Response.json({ error: "Too many options were selected." }, { status: 400 });
  }

  const services = await getServices({ publishedOnly: true });
  let priced;
  try {
    priced = priceQuoteItems(services, items);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Check the selected items." }, { status: 400 });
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
  const selections: QuoteSelection[] = priced.lines.flatMap((line) =>
    line.priced
      ? line.selections.map((selection) => ({
          question: `${line.serviceName}: ${selection.question}`,
          choice: selection.choice,
          price: selection.price,
        }))
      : [{ question: line.serviceName, choice: "Price on enquiry", price: "0.00" }],
  );

  await sql(
    `insert into quotations (
      public_token, quote_number, service_id, service_name, category_name, selections, total,
      customer_name, customer_phone, customer_email, notes, terms, items
    ) values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12,$13::jsonb)`,
    [
      token,
      quoteNumber,
      priced.lines[0]?.serviceId ?? null,
      priced.lines.map((line) => line.serviceName).join(", "),
      [...new Set(priced.lines.map((line) => line.categoryName))].join(", "),
      JSON.stringify(selections),
      priced.total,
      customerName,
      customerPhone,
      customerEmail,
      notes,
      settings.quotation_terms,
      JSON.stringify(priced.lines),
    ],
  );

  return Response.json({ token, quoteNumber, total: priced.total });
}
