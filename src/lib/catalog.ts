import { connection } from "next/server";
import { sql } from "./db";
import type {
  Category,
  Choice,
  ChoiceSize,
  Enquiry,
  Invoice,
  PortfolioItem,
  Question,
  Quotation,
  Service,
  Settings,
} from "./types";

type ServiceRow = Omit<Service, "questions" | "category_slug" | "category_name"> & {
  category_slug: string;
  category_name: string;
};

async function ready() {
  await connection();
}

export async function getSettings(): Promise<Settings> {
  await ready();
  const rows = await sql<Settings>("select * from settings where id = 1");
  if (!rows[0]) throw new Error("Business settings are missing.");
  return rows[0];
}

export async function getCategories(publishedOnly = true): Promise<Category[]> {
  await ready();
  return sql<Category>(
    `select * from categories ${publishedOnly ? "where published = true" : ""} order by sort_order, name`,
  );
}

export async function getCategory(slug: string, publishedOnly = true): Promise<Category | null> {
  await ready();
  const rows = await sql<Category>(
    `select * from categories where slug = $1 ${publishedOnly ? "and published = true" : ""}`,
    [slug],
  );
  return rows[0] ?? null;
}

async function attachQuestions(services: ServiceRow[]): Promise<Service[]> {
  if (services.length === 0) return [];
  const ids = services.map((service) => service.id);
  const questions = await sql<Question>(
    `select id, service_id, prompt, help_text, sort_order, answer_kind from service_questions
     where service_id = any($1::int[]) order by sort_order, id`,
    [ids],
  );
  const questionIds = questions.map((question) => question.id);
  const choices = questionIds.length
    ? await sql<Omit<Choice, "sizes">>(
        `select id, question_id, label, price_delta::text, sort_order, ask_quantity from service_choices
         where question_id = any($1::int[]) order by sort_order, id`,
        [questionIds],
      )
    : [];
  const choiceIds = choices.map((choice) => choice.id);
  const sizes = choiceIds.length
    ? await sql<ChoiceSize>(
        `select id, choice_id, label, price_delta::text, sort_order from service_choice_sizes
         where choice_id = any($1::int[]) order by sort_order, id`,
        [choiceIds],
      )
    : [];

  return services.map((service) => ({
    ...service,
    base_price: String(service.base_price),
    questions: questions
      .filter((question) => question.service_id === service.id)
      .map((question) => ({
        ...question,
        answer_kind: question.answer_kind === "quantity" || question.answer_kind === "multi" ? question.answer_kind : "single",
        choices: choices
          .filter((choice) => choice.question_id === question.id)
          .map((choice) => ({
            ...choice,
            ask_quantity: Boolean(choice.ask_quantity),
            sizes: sizes.filter((size) => size.choice_id === choice.id),
          })),
      })),
  }));
}

const serviceSelect = `
  select s.id, s.category_id, c.slug as category_slug, c.name as category_name,
         s.slug, s.name, s.description, s.image_path, s.quote_mode,
         s.base_price::text as base_price, s.published, s.sort_order
  from services s
  join categories c on c.id = s.category_id
`;

export async function getServices(options?: {
  publishedOnly?: boolean;
  categorySlug?: string;
}): Promise<Service[]> {
  await ready();
  const publishedOnly = options?.publishedOnly ?? true;
  const clauses = [];
  const params: unknown[] = [];
  if (publishedOnly) clauses.push("s.published = true and c.published = true");
  if (options?.categorySlug) {
    params.push(options.categorySlug);
    clauses.push(`c.slug = $${params.length}`);
  }
  const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
  const rows = await sql<ServiceRow>(`${serviceSelect} ${where} order by c.sort_order, s.sort_order, s.name`, params);
  return attachQuestions(rows);
}

export async function getService(slug: string, publishedOnly = true): Promise<Service | null> {
  await ready();
  const rows = await sql<ServiceRow>(
    `${serviceSelect} where s.slug = $1 ${publishedOnly ? "and s.published = true and c.published = true" : ""}`,
    [slug],
  );
  const [service] = await attachQuestions(rows);
  return service ?? null;
}

export async function getServiceById(id: number, publishedOnly = true): Promise<Service | null> {
  await ready();
  const rows = await sql<ServiceRow>(
    `${serviceSelect} where s.id = $1 ${publishedOnly ? "and s.published = true and c.published = true" : ""}`,
    [id],
  );
  const [service] = await attachQuestions(rows);
  return service ?? null;
}

export async function getPortfolio(publishedOnly = true): Promise<PortfolioItem[]> {
  await ready();
  return sql<PortfolioItem>(
    `select p.id, p.category_id, c.slug as category_slug, c.name as category_name,
            p.title, p.image_path, p.published, p.sort_order
     from portfolio_items p
     join categories c on c.id = p.category_id
     ${publishedOnly ? "where p.published = true and c.published = true" : ""}
     order by p.sort_order, p.id`,
  );
}

export async function getQuotations(): Promise<Quotation[]> {
  await ready();
  return sql<Quotation>(
    `select id, public_token, quote_number, service_id, service_name, category_name, selections,
            total::text as total, customer_name, customer_phone, customer_email, notes, terms,
            items, accepted_at::text as accepted_at, accepted_by, created_at::text as created_at
     from quotations order by created_at desc`,
  );
}

export async function getQuotationByToken(token: string): Promise<Quotation | null> {
  await ready();
  const rows = await sql<Quotation>(
    `select id, public_token, quote_number, service_id, service_name, category_name, selections,
            total::text as total, customer_name, customer_phone, customer_email, notes, terms,
            items, accepted_at::text as accepted_at, accepted_by, created_at::text as created_at
     from quotations where public_token = $1`,
    [token],
  );
  return rows[0] ?? null;
}

export async function getQuotationById(id: number): Promise<Quotation | null> {
  await ready();
  const rows = await sql<Quotation>(
    `select id, public_token, quote_number, service_id, service_name, category_name, selections,
            total::text as total, customer_name, customer_phone, customer_email, notes, terms,
            items, accepted_at::text as accepted_at, accepted_by, created_at::text as created_at
     from quotations where id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

const invoiceSelect = `
  select id, public_token, invoice_number, quotation_id, quote_number, customer_name, customer_phone,
         customer_email, items, total::text as total, notes, terms, sent_to, sent_at::text as sent_at,
         sent_by, created_by, created_at::text as created_at
  from invoices
`;

export async function getInvoices(): Promise<Invoice[]> {
  await ready();
  return sql<Invoice>(`${invoiceSelect} order by created_at desc`);
}

export async function getInvoiceById(id: number): Promise<Invoice | null> {
  await ready();
  const rows = await sql<Invoice>(`${invoiceSelect} where id = $1`, [id]);
  return rows[0] ?? null;
}

export async function getInvoiceByToken(token: string): Promise<Invoice | null> {
  await ready();
  const rows = await sql<Invoice>(`${invoiceSelect} where public_token = $1`, [token]);
  return rows[0] ?? null;
}

export async function getInvoiceByQuotation(quotationId: number): Promise<Invoice | null> {
  await ready();
  const rows = await sql<Invoice>(`${invoiceSelect} where quotation_id = $1`, [quotationId]);
  return rows[0] ?? null;
}

export async function getEnquiries(): Promise<Enquiry[]> {
  await ready();
  return sql<Enquiry>(
    `select id, service_id, service_name, customer_name, customer_phone, customer_email,
            message, status, response, created_at::text as created_at
     from enquiries order by created_at desc`,
  );
}
