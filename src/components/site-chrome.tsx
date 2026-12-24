"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { MobileQuoteBar } from "@/components/mobile-quote-bar";
import { ScrollMotion } from "@/components/scroll-motion";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Settings } from "@/lib/types";

export function SiteChrome({ settings, children }: { settings: Settings; children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }
  return (
    <>
      <SiteHeader businessName={settings.business_name} />
      <div key={pathname} className="site-main flex-1 pb-20 lg:pb-0">{children}</div>
      <SiteFooter settings={settings} />
      <MobileQuoteBar />
      <ScrollMotion />
    </>
  );
}
