import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { getQuotations } from "@/lib/catalog";
import { formatDate, money } from "@/lib/format";

async function QuotationsAdmin() {
  const quotations = await getQuotations();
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
                <p className="text-sm text-muted">{quote.customer_name} · {quote.customer_phone}</p>
                <p className="text-sm text-muted">{quote.service_name} · {formatDate(quote.created_at)}</p>
                <p className="text-sm font-bold">{quote.accepted_at ? "Accepted" : "Not accepted yet"}</p>
              </div>
              <Link href={`/quotations/${quote.public_token}`} className="btn btn-line min-h-10 text-sm">Open</Link>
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
