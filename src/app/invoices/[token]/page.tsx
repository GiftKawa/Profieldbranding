import { notFound } from "next/navigation";
import { DownloadInvoiceButton } from "@/components/download-invoice-button";
import { InvoiceSheet } from "@/components/invoice-sheet";
import { PageFrame } from "@/components/page-frame";
import { getInvoiceByToken, getSettings } from "@/lib/catalog";

const TOKEN = /^[0-9a-f-]{36}$/i;

async function InvoicePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!TOKEN.test(token)) notFound();
  const [invoice, settings] = await Promise.all([getInvoiceByToken(token), getSettings()]);
  if (!invoice) notFound();

  return (
    <main className="wrap py-12">
      <InvoiceSheet invoice={invoice} settings={settings} />
      <div className="no-print mx-auto mt-6 max-w-3xl">
        <DownloadInvoiceButton invoiceNumber={invoice.invoice_number} />
      </div>
    </main>
  );
}

export default function Page({ params }: { params: Promise<{ token: string }> }) {
  return (
    <PageFrame>
      <InvoicePage params={params} />
    </PageFrame>
  );
}
