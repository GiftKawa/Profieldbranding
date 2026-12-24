"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { quoteHref } from "@/lib/quote-link";

export function MobileQuoteBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/quote") || pathname.startsWith("/quotations")) {
    return null;
  }
  return (
    <div className="mobile-quote fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 backdrop-blur lg:hidden">
      <Link href={quoteHref(pathname)} className="btn btn-primary w-full">
        Get a Quote
      </Link>
    </div>
  );
}
