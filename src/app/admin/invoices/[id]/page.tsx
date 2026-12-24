import Link from "next/link";
import { notFound } from "next/navigation";
import { DownloadInvoiceButton } from "@/components/download-invoice-button";
import { InvoiceSheet } from "@/components/invoice-sheet";
import { PageFrame } from "@/components/page-frame";
import { SendInvoice } from "@/components/send-invoice";
import { getInvoiceById, getSettings } from "@/lib/catalog";
import { invoiceMailReady } from "@/lib/invoice-mail";

async function InvoiceAdmin({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoiceId = Number(id);
  if (!Number.isInteger(invoiceId) || invoiceId < 1) notFound();
  const [invoice, settings] = await Promise.all([getInvoiceById(invoiceId), getSettings()]);
  if (!invoice) notFound();

  return (
    <main className="grid gap-6">
      <div>
        <Link href="/admin/invoices" className="text-sm font-bold">All invoices</Link>
        <h1 className="display mt-2 text-3xl">{invoice.invoice_number}</h1>
        <p className="mt-2 text-muted">
          {invoice.sent_at ? `Last sent to ${invoice.sent_to}.` : "This invoice has not been sent yet."}
        </p>
      </div>
      <div className="no-print">
        <SendInvoice
          id={invoice.id}
          defaultEmail={invoice.sent_to || invoice.customer_email}
          mailReady={invoiceMailReady()}
          fromEmail={settings.invoice_from_email}
        />
      </div>
      <InvoiceSheet invoice={invoice} settings={settings} />
      <div className="no-print flex flex-wrap gap-3">
        <DownloadInvoiceButton invoiceNumber={invoice.invoice_number} />
        <Link href={`/invoices/${invoice.public_token}`} className="btn btn-line">Open customer view</Link>
      </div>
    </main>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PageFrame>
      <InvoiceAdmin params={params} />
    </PageFrame>
  );
}
