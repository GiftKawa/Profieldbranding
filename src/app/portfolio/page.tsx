import { PageFrame } from "@/components/page-frame";
import { PortfolioGallery } from "@/components/portfolio-gallery";
import { getCategories, getPortfolio } from "@/lib/catalog";

async function PortfolioPage() {
  const [categories, items] = await Promise.all([getCategories(true), getPortfolio(true)]);
  return (
    <main className="wrap py-12">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Portfolio</p>
      <h1 className="display mt-2 text-4xl">Completed work</h1>
      <p className="mt-3 max-w-2xl text-muted">Filter by service category. These gallery photos are samples until Profield uploads finished client jobs.</p>
      <PortfolioGallery categories={categories} items={items} />
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <PortfolioPage />
    </PageFrame>
  );
}
