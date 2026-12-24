import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Suspense } from "react";
import { SiteChrome } from "@/components/site-chrome";
import { getSettings } from "@/lib/catalog";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Profield Company Branding | Jane Furse",
  description: "Branding, signage and printing from Profield Company Branding in Jane Furse.",
};

async function Chrome({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return <SiteChrome settings={settings}>{children}</SiteChrome>;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Suspense fallback={<div className="min-h-20 bg-white" />}>
          <Chrome>{children}</Chrome>
        </Suspense>
      </body>
    </html>
  );
}
