import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { getEnquiries, getQuotations } from "@/lib/catalog";
import { formatDate, money } from "@/lib/format";

async function Dashboard() {
  const [enquiries, quotations] = await Promise.all([getEnquiries(), getQuotations()]);
  const fresh = enquiries.filter((item) => item.status === "new");
  return (
    <main>
      <h1 className="display text-3xl">Dashboard</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="card p-5">
          <p className="text-sm text-muted">New enquiries</p>
          <p className="display mt-1 text-4xl">{fresh.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-muted">Generated quotations</p>
          <p className="display mt-1 text-4xl">{quotations.length}</p>
        </div>
      </div>
      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Latest enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm font-bold">Open</Link>
          </div>
          <div className="grid gap-2">
            {fresh.slice(0, 5).map((item) => (
              <article key={item.id} className="card p-4">
                <p className="font-bold">{item.customer_name}</p>
                <p className="text-sm text-muted">{item.service_name || "General enquiry"} · {formatDate(item.created_at)}</p>
              </article>
            ))}
            {fresh.length === 0 ? <p className="text-sm text-muted">No new enquiries.</p> : null}
          </div>
        </div>
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Latest quotations</h2>
            <Link href="/admin/quotations" className="text-sm font-bold">Open</Link>
          </div>
          <div className="grid gap-2">
            {quotations.slice(0, 5).map((item) => (
              <article key={item.id} className="card p-4">
                <p className="font-bold">{item.quote_number} · {money(item.total)}</p>
                <p className="text-sm text-muted">{item.customer_name} · {item.service_name}</p>
              </article>
            ))}
            {quotations.length === 0 ? <p className="text-sm text-muted">No quotations yet.</p> : null}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <Dashboard />
    </PageFrame>
  );
}
