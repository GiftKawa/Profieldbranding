import Link from "next/link";
import { AcceptQuoteStaff } from "@/components/accept-quote-staff";
import { PrepareInvoice } from "@/components/prepare-invoice";
import { PageFrame } from "@/components/page-frame";
import { PhoneLink, WhatsAppLink } from "@/components/contact-links";
import { getInvoices, getQuotations } from "@/lib/catalog";
import { formatDate, money } from "@/lib/format";

async function QuotationsAdmin() {
  const [quotations, invoices] = await Promise.all([getQuotations(), getInvoices()]);
  const invoiceByQuote = new Map(invoices.map((invoice) => [invoice.quotation_id, invoice.id]));
  return (
    <main>
      <h1 className="display text-3xl">Quotations</h1>
      <p className="mt-2 text-muted">Automatically generated quotes from the website.</p>
      <div className="mt-6 grid gap-3">
        {quotations.map((quote) => (
          <article key={quote.id} className="card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold">{quote.quote_number} · {money(quote.total)}</p>
                <p className="text-sm text-muted">{quote.customer_name} · <PhoneLink phone={quote.customer_phone} /></p>
                <p className="text-sm text-muted">{quote.service_name} · {formatDate(quote.created_at)}</p>
                <p className="text-sm font-bold">
                  {quote.accepted_at
                    ? quote.accepted_by === "customer"
                      ? "Accepted by the customer"
                      : "Accepted"
                    : "Not accepted yet"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <WhatsAppLink
                  whatsapp={quote.customer_phone}
                  label="WhatsApp"
                  text={`Hello ${quote.customer_name}, this is Profield Company Branding about quotation ${quote.quote_number}.`}
                  className="btn btn-whatsapp min-h-10 text-sm"
                />
                <Link href={`/quotations/${quote.public_token}`} className="btn btn-line min-h-10 text-sm">Open</Link>
                <AcceptQuoteStaff id={quote.id} accepted={Boolean(quote.accepted_at)} />
                {quote.accepted_at ? (
                  <PrepareInvoice quotationId={quote.id} invoiceId={invoiceByQuote.get(quote.id) ?? null} />
                ) : null}
              </div>
            </div>
          </article>
        ))}
        {quotations.length === 0 ? <p className="text-sm text-muted">No quotations have been generated yet.</p> : null}
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <QuotationsAdmin />
    </PageFrame>
  );
}
