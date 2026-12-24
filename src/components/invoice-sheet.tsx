import Image from "next/image";
import { BankingDetails } from "@/components/banking-details";
import { PhoneLink } from "@/components/contact-links";
import { formatDate, money } from "@/lib/format";
import { invoiceLines } from "@/lib/quotation";
import type { Invoice, Settings } from "@/lib/types";

export function InvoiceSheet({ invoice, settings }: { invoice: Invoice; settings: Settings }) {
  const lines = invoiceLines(invoice);
  const hasUnpriced = lines.some((line) => !line.priced);

  return (
    <article className="quote-sheet card mx-auto max-w-3xl p-6 md:p-8">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Invoice</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="display text-4xl">{invoice.invoice_number}</h1>
        <p className="text-sm text-muted">{formatDate(invoice.created_at)}</p>
      </div>
      <p className="mt-3 text-sm font-bold">Quotation {invoice.quote_number}</p>
      <Image src="/images/profield-logo.png" alt={settings.business_name} width={180} height={66} className="quote-logo mt-4" />
      <p className="text-sm text-muted">{settings.address}</p>
      <p className="mt-2 text-sm"><PhoneLink phone={settings.phone} /></p>
      {settings.phone_alt ? <p className="text-sm"><PhoneLink phone={settings.phone_alt} /></p> : null}
      <div className="mt-6 border-t border-line pt-4">
        <p className="font-bold">{invoice.customer_name}</p>
        <p className="text-sm"><PhoneLink phone={invoice.customer_phone} /></p>
        {invoice.customer_email ? <p className="text-sm text-muted">{invoice.customer_email}</p> : null}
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
              <p className="mt-2 text-sm text-muted">Price to be confirmed. Profield will confirm this item before production.</p>
            ) : null}
            <p className="mt-3 flex justify-between text-sm font-bold">
              <span>Item total</span>
              <span>{line.priced ? money(line.total) : "To be confirmed"}</span>
            </p>
          </section>
        ))}
        <p className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span>{hasUnpriced && Number(invoice.total) === 0 ? "To be confirmed" : money(invoice.total)}</span>
        </p>
      </div>
      {invoice.notes ? <p className="mt-4 text-sm text-muted">Notes: {invoice.notes}</p> : null}
      <section className="mt-6 border-t border-line pt-4">
        <h2 className="text-lg font-bold">Terms</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{invoice.terms}</p>
      </section>
      <BankingDetails settings={settings} quoteNumber={invoice.invoice_number} />
    </article>
  );
}
