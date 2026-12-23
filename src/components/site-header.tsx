"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { quoteHref } from "@/lib/quote-link";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ businessName }: { businessName: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const quoteLink = quoteHref(pathname);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink text-white">
      <div className="wrap flex h-20 items-center justify-between gap-2">
        <Link href="/" className="flex min-w-0 items-center no-underline" onClick={() => setOpen(false)}>
          <span className="rounded-lg bg-white px-1.5 py-1">
            <Image src="/images/profield-logo.jpg" alt={businessName} width={168} height={62} className="h-12 w-auto sm:h-14" priority />
          </span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-semibold lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={`no-underline ${pathname === link.href ? "text-white underline decoration-2 underline-offset-8" : "text-white/75"}`}
            >
              {link.label}
            </Link>
          ))}
          <Link href={quoteLink} className="btn btn-primary min-h-10 px-4 text-sm">
            Get a Quote
          </Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <Link href={quoteLink} className="btn btn-primary min-h-10 whitespace-nowrap px-3 text-sm">
            Get a Quote
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="text-lg leading-none">{open ? "×" : "☰"}</span>
          </button>
        </div>
      </div>
      {open ? (
        <nav className="border-t border-white/10 py-3 lg:hidden">
          <div className="wrap grid gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`rounded-xl px-3 py-3 text-base font-semibold no-underline ${pathname === link.href ? "bg-white text-ink" : "text-white"}`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
