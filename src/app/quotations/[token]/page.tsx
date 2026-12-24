import Image from "next/image";
import { notFound } from "next/navigation";
import { AcceptQuote } from "@/components/accept-quote";
import { BankingDetails } from "@/components/banking-details";
import { PhoneLink, WhatsAppLink } from "@/components/contact-links";
import { DownloadQuoteButton } from "@/components/download-quote-button";
import { PageFrame } from "@/components/page-frame";
import { getQuotationByToken, getSettings } from "@/lib/catalog";
import { formatDate, money } from "@/lib/format";
import { quotationLines } from "@/lib/quotation";

const TOKEN = /^[0-9a-f-]{36}$/i;

async function QuotationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!TOKEN.test(token)) notFound();
  const [quote, settings] = await Promise.all([getQuotationByToken(token), getSettings()]);
  if (!quote) notFound();
  const lines = quotationLines(quote);
  const hasUnpriced = lines.some((line) => !line.priced);

  return (
    <main className="wrap py-12">
      <article className="quote-sheet card mx-auto max-w-3xl p-6 md:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Quotation</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h1 className="display text-4xl">{quote.quote_number}</h1>
          <p className="text-sm text-muted">{formatDate(quote.created_at)}</p>
        </div>
        {quote.accepted_at ? <p className="mt-3 text-sm font-bold">Accepted on {formatDate(quote.accepted_at)}</p> : null}
        <Image src="/images/profield-logo.png" alt={settings.business_name} width={180} height={66} className="mt-4 h-14 w-auto" />
        <p className="text-sm text-muted">{settings.address}</p>
        <p className="mt-2 text-sm"><PhoneLink phone={settings.phone} /></p>
        {settings.phone_alt ? <p className="text-sm"><PhoneLink phone={settings.phone_alt} /></p> : null}
        <div className="no-print mt-3">
          <WhatsAppLink
            whatsapp={settings.whatsapp}
            label="WhatsApp Profield"
            text={`Hello Profield, I have a question about quotation ${quote.quote_number}.`}
          />
        </div>
        <div className="mt-6 border-t border-line pt-4">
          <p className="font-bold">{quote.customer_name}</p>
          <p className="text-sm"><PhoneLink phone={quote.customer_phone} /></p>
          {quote.customer_email ? <p className="text-sm text-muted">{quote.customer_email}</p> : null}
        </div>
        <div className="mt-6 grid gap-5">
          {lines.map((line) => (
            <section key={`${line.serviceId}-${line.serviceName}`}>
              <p className="text-sm text-muted">{line.categoryName}</p>
              <h2 className="text-xl font-bold">{line.serviceName}</h2>
              {line.selections.length ? (
                <ul className="mt-3 space-y-2">
                  {line.selections.map((selection, index) => (
                    <li key={`${line.serviceId}-${selection.question}-${index}`} className="flex justify-between gap-4 border-b border-line py-2 text-sm">
                      <span>{selection.question}: {selection.choice}</span>
                      {line.priced ? <span>{money(selection.price)}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : null}
              {!line.priced ? (
                <p className="mt-2 text-sm text-muted">
                  {line.quoteMode === "enquiry"
                    ? "Price on enquiry. Profield will confirm this item before production."
                    : "Price to be confirmed. Profield will confirm this item before production."}
                </p>
              ) : null}
              <p className="mt-3 flex justify-between text-sm font-bold">
                <span>Item total</span>
                <span>{line.priced ? money(line.total) : "To be confirmed"}</span>
              </p>
            </section>
          ))}
          <p className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>{hasUnpriced && Number(quote.total) === 0 ? "To be confirmed" : money(quote.total)}</span>
          </p>
          {hasUnpriced ? (
            <p className="text-sm leading-6 text-muted">
              The total covers the priced items only. Items waiting on a price are confirmed by Profield before production.
            </p>
          ) : null}
        </div>
        {quote.notes ? <p className="mt-4 text-sm text-muted">Notes: {quote.notes}</p> : null}
        <section className="mt-6 border-t border-line pt-4">
          <h2 className="text-lg font-bold">Terms</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{quote.terms}</p>
        </section>
        <BankingDetails settings={settings} quoteNumber={quote.quote_number} />
        <div className="no-print mt-6 grid gap-3">
          <DownloadQuoteButton quoteNumber={quote.quote_number} />
          <AcceptQuote token={quote.public_token} accepted={Boolean(quote.accepted_at)} />
        </div>
      </article>
    </main>
  );
}

export default function Page({ params }: { params: Promise<{ token: string }> }) {
  return (
    <PageFrame>
      <QuotationPage params={params} />
    </PageFrame>
  );
}
