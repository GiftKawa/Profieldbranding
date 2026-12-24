import { PageFrame } from "@/components/page-frame";
import { QuoteWizard } from "@/components/quote-wizard";
import { getServices } from "@/lib/catalog";

async function QuotePage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const services = await getServices({ publishedOnly: true });
  return (
    <main className="wrap py-12">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Quotation</p>
      <h1 className="display mt-2 text-4xl">Get a quote</h1>
      <p className="mt-3 max-w-2xl text-muted">Choose one or more items, enter the quantity and options, review the price, then download or accept the quotation.</p>
      <QuoteWizard services={services} initialSlug={service} />
    </main>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  return (
    <PageFrame>
      <QuotePage searchParams={searchParams} />
    </PageFrame>
  );
}
