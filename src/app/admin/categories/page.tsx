import { AdminCategories } from "@/components/admin-categories";
import { PageFrame } from "@/components/page-frame";
import { requireAdminPage } from "@/lib/admin-auth";
import { getCategories } from "@/lib/catalog";

async function CategoriesAdmin() {
  await requireAdminPage();
  const categories = await getCategories(false);
  return (
    <main>
      <h1 className="display text-3xl">Categories</h1>
      <p className="mt-2 text-muted">These cards are what customers see on the website.</p>
      <div className="mt-6">
        <AdminCategories categories={categories} />
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <CategoriesAdmin />
    </PageFrame>
  );
}
