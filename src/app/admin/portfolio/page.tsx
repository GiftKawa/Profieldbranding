import { AdminPortfolio } from "@/components/admin-portfolio";
import { PageFrame } from "@/components/page-frame";
import { requireAdminPage } from "@/lib/admin-auth";
import { getCategories, getPortfolio } from "@/lib/catalog";

async function PortfolioAdmin() {
  await requireAdminPage();
  const [categories, items] = await Promise.all([getCategories(false), getPortfolio(false)]);
  return (
    <main>
      <h1 className="display text-3xl">Portfolio</h1>
      <p className="mt-2 text-muted">Upload completed work and assign a category.</p>
      <div className="mt-6">
        <AdminPortfolio categories={categories} items={items} />
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <PortfolioAdmin />
    </PageFrame>
  );
}
