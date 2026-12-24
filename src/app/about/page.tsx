import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { Photo } from "@/components/photo";
import { getSettings } from "@/lib/catalog";

async function AboutPage() {
  const settings = await getSettings();
  return (
    <main className="wrap py-12 md:py-16">
      <div data-reveal suppressHydrationWarning>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">About</p>
        <h1 className="display mt-2 max-w-3xl text-4xl md:text-5xl">{settings.business_name}</h1>
        <p className="mt-3 text-lg text-ink-soft">{settings.tagline}</p>
      </div>
      <div className="mt-8 grid items-start gap-8 md:grid-cols-2 md:gap-12">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[22px]" data-reveal suppressHydrationWarning>
          <Photo src="/images/about-team.jpg" alt="Print finishing at Profield" className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
        </div>
        <div className="space-y-4 leading-7 text-ink-soft" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: "90ms" }}>
          <p>{settings.about}</p>
          <div>
            <h2 className="font-bold text-ink">What makes us unique</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {settings.difference.split(";").map((item) => item.trim()).filter(Boolean).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <p>{settings.address}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/quote" className="btn btn-primary">Get a Quote</Link>
            <Link href="/contact" className="btn btn-line">Contact</Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <AboutPage />
    </PageFrame>
  );
}
