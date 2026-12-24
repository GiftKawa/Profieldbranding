import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin-shell";
import { StaffLogin } from "@/components/staff-login";
import { readAdmin } from "@/lib/admin-auth";

async function AdminGate({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await readAdmin(await headers());
  if (!session.verified) return <StaffLogin />;
  return (
    <AdminShell viewerName={session.name || "Staff"} role={session.role === "admin" ? "admin" : "employee"}>
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="px-4 py-16 text-sm text-muted">Loading admin…</div>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
