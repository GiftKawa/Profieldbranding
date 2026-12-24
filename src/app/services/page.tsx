import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { Photo } from "@/components/photo";
import { getCategories } from "@/lib/catalog";

async function ServicesPage() {
  const categories = await getCategories(true);
  return (
    <main className="wrap py-12 md:py-16">
      <div data-reveal suppressHydrationWarning>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Services</p>
        <h1 className="display mt-2 text-4xl md:text-5xl">Choose a category</h1>
        <p className="mt-3 max-w-2xl text-muted">Each category opens the services Profield currently publishes, with photos, options and a quote or enquiry button.</p>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {categories.map((category, index) => (
          <Link key={category.id} href={`/services/${category.slug}`} className="card no-underline" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${Math.min(index, 5) * 70}ms` }}>
            <div className="card-media relative aspect-[4/3]">
              <Photo src={category.image_path} alt={category.name} className="object-cover" />
            </div>
            <div className="p-3 md:p-4">
              <h2 className="font-bold">{category.name}</h2>
              <p className="mt-1 hidden text-sm text-muted sm:block">{category.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <ServicesPage />
    </PageFrame>
  );
}
