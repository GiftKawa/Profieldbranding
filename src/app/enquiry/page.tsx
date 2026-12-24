import { PageFrame } from "@/components/page-frame";
import { EnquiryForm } from "@/components/enquiry-form";
import { getService, getServices } from "@/lib/catalog";

async function EnquiryPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service: slug } = await searchParams;
  const [services, selected] = await Promise.all([
    getServices({ publishedOnly: true }),
    slug ? getService(slug, true) : Promise.resolve(null),
  ]);
  return (
    <main className="wrap py-12">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Custom enquiry</p>
      <h1 className="display mt-2 text-4xl">Tell us what you need</h1>
      <p className="mt-3 max-w-2xl text-muted">Use this for signs, banners, design and any job that needs a personal quotation.</p>
      <EnquiryForm services={services} initialServiceId={selected?.id ?? null} />
    </main>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  return (
    <PageFrame>
      <EnquiryPage searchParams={searchParams} />
    </PageFrame>
  );
}
