import { AdminSettings } from "@/components/admin-settings";
import { PageFrame } from "@/components/page-frame";
import { requireAdminPage } from "@/lib/admin-auth";
import { getSettings } from "@/lib/catalog";

async function SettingsAdmin() {
  await requireAdminPage();
  const settings = await getSettings();
  return (
    <main>
      <h1 className="display text-3xl">Settings</h1>
      <p className="mt-2 text-muted">Business details, quotation terms, banking details, invoice sender and contact information.</p>
      <div className="mt-6">
        <AdminSettings settings={settings} />
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <SettingsAdmin />
    </PageFrame>
  );
}
