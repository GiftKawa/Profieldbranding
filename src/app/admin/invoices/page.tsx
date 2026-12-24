import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { getInvoices } from "@/lib/catalog";
import { formatDate, money } from "@/lib/format";

async function InvoicesAdmin() {
  const invoices = await getInvoices();
  return (
    <main>
      <h1 className="display text-3xl">Invoices</h1>
      <p className="mt-2 text-muted">Invoices prepared from accepted quotations. Choose the email address before sending.</p>
      <div className="mt-6 grid gap-3">
        {invoices.map((invoice) => (
          <article key={invoice.id} className="card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold">{invoice.invoice_number} · {money(invoice.total)}</p>
                <p className="text-sm text-muted">{invoice.customer_name} · {invoice.quote_number}</p>
                <p className="text-sm text-muted">{formatDate(invoice.created_at)}</p>
                <p className="text-sm font-bold">
                  {invoice.sent_at ? `Sent to ${invoice.sent_to}` : "Not sent yet"}
                </p>
              </div>
              <Link href={`/admin/invoices/${invoice.id}`} className="btn btn-line min-h-10 text-sm">Open</Link>
            </div>
          </article>
        ))}
        {invoices.length === 0 ? <p className="text-sm text-muted">No invoices have been prepared yet.</p> : null}
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <InvoicesAdmin />
    </PageFrame>
  );
}
