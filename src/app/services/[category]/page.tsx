import Link from "next/link";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/page-frame";
import { Photo } from "@/components/photo";
import { getCategory, getServices } from "@/lib/catalog";
import { money } from "@/lib/format";
import { startingPrice } from "@/lib/pricing";

async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = await getCategory(slug, true);
  if (!category) notFound();
  const services = await getServices({ publishedOnly: true, categorySlug: slug });

  return (
    <main className="wrap py-12 md:py-16">
      <div data-reveal suppressHydrationWarning>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Services</p>
        <h1 className="display mt-2 text-4xl md:text-5xl">{category.name}</h1>
        <p className="mt-3 max-w-2xl text-muted">{category.summary}</p>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {services.map((service, index) => (
          <Link key={service.id} href={`/services/${category.slug}/${service.slug}`} className="card no-underline md:grid md:grid-cols-[180px_1fr]" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${Math.min(index, 5) * 70}ms` }}>
            <div className="card-media relative aspect-[4/3] md:aspect-auto md:min-h-full">
              <Photo src={service.image_path} alt={service.name} className="object-cover" />
            </div>
            <div className="p-4">
              <h2 className="text-lg font-bold">{service.name}</h2>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{service.description}</p>
              <p className="mt-3 text-sm font-bold">
                {service.quote_mode === "instant"
                  ? (startingPrice(service) > 0 ? `From ${money(startingPrice(service))}` : "Quotation")
                  : "Custom enquiry"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default function Page({ params }: { params: Promise<{ category: string }> }) {
  return (
    <PageFrame>
      <CategoryPage params={params} />
    </PageFrame>
  );
}
