import { AdminServices } from "@/components/admin-services";
import { PageFrame } from "@/components/page-frame";
import { requireAdminPage } from "@/lib/admin-auth";
import { getCategories, getServices } from "@/lib/catalog";

async function ServicesAdmin() {
  await requireAdminPage();
  const [categories, services] = await Promise.all([getCategories(false), getServices({ publishedOnly: false })]);
  return (
    <main>
      <h1 className="display text-3xl">Services</h1>
      <p className="mt-2 text-muted">Edit details, questions and prices, then publish.</p>
      <div className="mt-6">
        <AdminServices categories={categories} services={services} />
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <ServicesAdmin />
    </PageFrame>
  );
}
