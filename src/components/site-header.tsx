"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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
  const [scrolled, setScrolled] = useState(false);
  const quoteLink = quoteHref(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header sticky top-0 z-40 border-b border-line bg-white/95 text-ink backdrop-blur ${scrolled ? "is-scrolled" : ""}`}>
      <div className="wrap flex h-20 items-center justify-between gap-2">
        <Link href="/" className="flex min-w-0 items-center no-underline" onClick={() => setOpen(false)}>
          <Image src="/images/profield-logo.png" alt={businessName} width={168} height={62} className="h-12 w-auto sm:h-14" priority />
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-semibold lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={`nav-link no-underline ${pathname === link.href ? "is-current text-blue" : "text-ink-soft"}`}
            >
              {link.label}
            </Link>
          ))}
          <Link href={quoteLink} className="btn btn-primary min-h-10 px-4 text-sm">
            Get a Quote
          </Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <Link href={quoteLink} className="btn btn-primary min-h-10 whitespace-nowrap px-3 text-sm" onClick={() => setOpen(false)}>
            Get a Quote
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-ink"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="text-lg leading-none">{open ? "×" : "☰"}</span>
          </button>
        </div>
      </div>
      <nav className={`mobile-menu border-line lg:hidden ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <div className="mobile-menu-inner">
          <div className="wrap grid gap-1 py-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                tabIndex={open ? 0 : -1}
                className={`rounded-xl px-3 py-3 text-base font-semibold no-underline ${pathname === link.href ? "bg-blue text-white" : "text-ink"}`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}
