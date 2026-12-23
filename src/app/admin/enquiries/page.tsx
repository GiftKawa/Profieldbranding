import { AdminEnquiries } from "@/components/admin-enquiries";
import { PageFrame } from "@/components/page-frame";
import { getEnquiries } from "@/lib/catalog";

async function EnquiriesAdmin() {
  const enquiries = await getEnquiries();
  return (
    <main>
      <h1 className="display text-3xl">Enquiries</h1>
      <p className="mt-2 text-muted">Review special requests and respond.</p>
      <div className="mt-6">
        <AdminEnquiries enquiries={enquiries} />
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <EnquiriesAdmin />
    </PageFrame>
  );
}
