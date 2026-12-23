import Image from "next/image";
import Link from "next/link";
import type { Settings } from "@/lib/types";
import { phoneHref, whatsappHref } from "@/lib/format";

export function SiteFooter({ settings }: { settings: Settings }) {
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="wrap grid gap-8 py-10 md:grid-cols-3">
        <div>
          <span className="inline-block rounded-xl bg-white px-2 py-1">
            <Image src="/images/profield-logo.jpg" alt={settings.business_name} width={220} height={80} className="h-16 w-auto" />
          </span>
          <p className="mt-3 max-w-sm text-sm text-white/70">{settings.tagline}</p>
        </div>
        <div className="text-sm leading-7 text-white/80">
          <p>{settings.address}</p>
          <p>
            <a href={phoneHref(settings.phone)}>{settings.phone}</a>
            {settings.phone_alt ? ` · ${settings.phone_alt}` : ""}
          </p>
          <p>
            <a href={whatsappHref(settings.whatsapp)}>WhatsApp</a>
          </p>
        </div>
        <div className="flex flex-col items-start gap-3">
          <Link href="/quote" className="btn btn-primary">
            Get a Quote
          </Link>
          <a href="https://www.facebook.com/profile.php?id=100067460181052" className="text-sm text-white/80" target="_blank" rel="noreferrer">
            Facebook
          </a>
          <Link href="/admin" className="text-sm text-white/50 no-underline">
            Staff admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
