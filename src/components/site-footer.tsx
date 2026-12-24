import Image from "next/image";
import Link from "next/link";
import { PhoneLink, WhatsAppLink } from "@/components/contact-links";
import type { Settings } from "@/lib/types";

export function SiteFooter({ settings }: { settings: Settings }) {
  return (
    <footer className="mt-auto bg-blue text-white">
      <div className="wrap grid gap-8 py-10 md:grid-cols-3">
        <div>
          <span className="inline-block rounded-xl bg-white px-2 py-1">
            <Image src="/images/profield-logo.png" alt={settings.business_name} width={220} height={80} className="h-16 w-auto" />
          </span>
          <p className="mt-3 max-w-sm text-sm text-white/85">{settings.tagline}</p>
        </div>
        <div className="text-sm leading-7 text-white/90">
          <p>{settings.address}</p>
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            <PhoneLink phone={settings.phone} className="contact-link text-white" />
            {settings.phone_alt ? <PhoneLink phone={settings.phone_alt} className="contact-link text-white" /> : null}
          </p>
          <div className="mt-3">
            <WhatsAppLink whatsapp={settings.whatsapp} label="WhatsApp" text="Hello Profield, I would like a quote." />
          </div>
        </div>
        <div className="flex flex-col items-start gap-3">
          <Link href="/quote" className="btn btn-primary">
            Get a Quote
          </Link>
          <a href="https://www.facebook.com/profile.php?id=100067460181052" className="text-sm text-white/90" target="_blank" rel="noreferrer">
            Facebook
          </a>
          <Link href="/admin" className="text-sm text-white/75 no-underline">
            Staff admin
          </Link>
        </div>
      </div>
      <div className="border-t border-white/20">
        <p className="wrap py-4 text-sm text-white/85">Created by PNT</p>
      </div>
    </footer>
  );
}
