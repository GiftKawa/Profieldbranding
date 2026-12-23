import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin-shell";
import { readAdmin } from "@/lib/admin-auth";

async function AdminGate({ children }: { children: React.ReactNode }) {
  await connection();
  const identity = await readAdmin(await headers());
  if (!identity.verified) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <h1 className="display text-3xl">Staff admin</h1>
        <p className="mt-4 leading-7 text-muted">
          Sign in to Grok Build to manage categories, services, quotations, enquiries and portfolio. Customer pages stay open without this sign-in when the site is public.
        </p>
      </main>
    );
  }
  return <AdminShell viewerName={identity.name || "Staff"}>{children}</AdminShell>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="px-4 py-16 text-sm text-muted">Loading admin…</div>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
