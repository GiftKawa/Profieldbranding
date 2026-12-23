import { notFound } from "next/navigation";
import { PageFrame } from "@/components/page-frame";
import { DownloadQuoteButton } from "@/components/download-quote-button";
import { getQuotationByToken, getSettings } from "@/lib/catalog";
import { formatDate, money } from "@/lib/format";

const TOKEN = /^[0-9a-f-]{36}$/i;

async function QuotationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!TOKEN.test(token)) notFound();
  const [quote, settings] = await Promise.all([getQuotationByToken(token), getSettings()]);
  if (!quote) notFound();

  return (
    <main className="wrap py-12">
      <article className="quote-sheet card mx-auto max-w-3xl p-6 md:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-red">Quotation</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h1 className="display text-4xl">{quote.quote_number}</h1>
          <p className="text-sm text-muted">{formatDate(quote.created_at)}</p>
        </div>
        <p className="mt-4 font-bold">{settings.business_name}</p>
        <p className="text-sm text-muted">{settings.address}</p>
        <p className="text-sm text-muted">{settings.phone}</p>
        <div className="mt-6 border-t border-line pt-4">
          <p className="font-bold">{quote.customer_name}</p>
          <p className="text-sm text-muted">{quote.customer_phone}</p>
          {quote.customer_email ? <p className="text-sm text-muted">{quote.customer_email}</p> : null}
        </div>
        <div className="mt-6">
          <p className="text-sm text-muted">{quote.category_name}</p>
          <h2 className="text-xl font-bold">{quote.service_name}</h2>
          <ul className="mt-4 space-y-2">
            {quote.selections.map((selection) => (
              <li key={selection.question} className="flex justify-between gap-4 border-b border-line py-2 text-sm">
                <span>{selection.question}: {selection.choice}</span>
                <span>{money(selection.price)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>{money(quote.total)}</span>
          </p>
        </div>
        {quote.notes ? <p className="mt-4 text-sm text-muted">Notes: {quote.notes}</p> : null}
        <p className="mt-6 text-sm leading-6 text-muted">{quote.terms}</p>
        <div className="no-print mt-6">
          <DownloadQuoteButton quoteNumber={quote.quote_number} />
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
