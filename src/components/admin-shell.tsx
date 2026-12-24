"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { NotificationBell } from "@/components/notification-bell";
import type { StaffRole } from "@/lib/staff-auth";

const links = [
  { href: "/admin", label: "Dashboard", adminOnly: false },
  { href: "/admin/categories", label: "Categories", adminOnly: true },
  { href: "/admin/services", label: "Services", adminOnly: true },
  { href: "/admin/quotations", label: "Quotations", adminOnly: false },
  { href: "/admin/invoices", label: "Invoices", adminOnly: false },
  { href: "/admin/enquiries", label: "Enquiries", adminOnly: false },
  { href: "/admin/portfolio", label: "Portfolio", adminOnly: true },
  { href: "/admin/settings", label: "Settings", adminOnly: true },
  { href: "/admin/employees", label: "Staff", adminOnly: true },
];

export function AdminShell({
  viewerName,
  role,
  children,
}: {
  viewerName: string;
  role: StaffRole;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    const response = await fetch("/api/admin/logout", { method: "POST" });
    if (!response.ok) return;
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-blue px-4 py-4 text-white lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r lg:border-white/15">
        <Link href="/" className="inline-block rounded-lg bg-white px-1.5 py-1 no-underline">
          <Image src="/images/profield-logo.png" alt="Profield Company Branding" width={132} height={48} className="h-10 w-auto" />
        </Link>
        <p className="mt-2 text-sm font-bold">{role === "admin" ? "Profield admin" : "Profield staff"}</p>
        <p className="mt-1 text-xs text-white/60">{viewerName}</p>
        <button type="button" className="mt-3 text-left text-xs font-semibold text-white/80" onClick={() => void signOut()}>
          Sign out
        </button>
        <nav className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
          {links.filter((link) => role === "admin" || !link.adminOnly).map((link) => {
            const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3 py-2 text-sm font-semibold no-underline ${active ? "bg-white text-ink" : "text-white/80"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="px-4 py-6 md:px-8">
        <div className="mb-4 flex justify-end">
          <NotificationBell />
        </div>
        {children}
      </div>
    </div>
  );
}
