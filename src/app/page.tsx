import Link from "next/link";
import { LinkedDirections, PhoneLink, WhatsAppLink } from "@/components/contact-links";
import { PageFrame } from "@/components/page-frame";
import { Photo } from "@/components/photo";
import { getCategories, getPortfolio, getSettings } from "@/lib/catalog";

async function HomePage() {
  const [settings, categories, portfolio] = await Promise.all([
    getSettings(),
    getCategories(true),
    getPortfolio(true),
  ]);
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${settings.map_lng - 0.02}%2C${settings.map_lat - 0.015}%2C${settings.map_lng + 0.02}%2C${settings.map_lat + 0.015}&layer=mapnik&marker=${settings.map_lat}%2C${settings.map_lng}`;

  return (
    <main>
      <section className="relative isolate min-h-[78vh] overflow-hidden bg-blue text-white lg:min-h-[540px]">
        <Photo src="/images/hero-workshop.jpg" alt="Printed banners and boards in a branding workshop" className="object-cover" priority sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-r from-blue via-blue/80 to-blue/30" />
        <div className="hero-copy wrap relative flex min-h-[78vh] flex-col justify-end py-16 md:py-20 lg:min-h-[540px] lg:py-14">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/70">Jane Furse</p>
          <h1 className="display mt-3 max-w-3xl text-4xl leading-tight md:text-6xl">{settings.tagline}</h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/quote" className="btn btn-primary">Get a Quote</Link>
            <Link href="/portfolio" className="btn btn-ghost">View Our Work</Link>
          </div>
        </div>
      </section>

      <section className="wrap py-14 md:py-20 lg:pt-12">
        <div className="mb-6 flex items-end justify-between gap-4" data-reveal suppressHydrationWarning>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Services</p>
            <h2 className="display mt-1 text-3xl md:text-4xl">What we print and brand</h2>
          </div>
          <Link href="/services" className="text-sm font-bold no-underline">All services</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {categories.map((category, index) => (
            <Link key={category.id} href={`/services/${category.slug}`} className="card no-underline" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${Math.min(index, 5) * 70}ms` }}>
              <div className="card-media relative aspect-[4/3]">
                <Photo src={category.image_path} alt={category.name} className="object-cover" />
              </div>
              <div className="p-3 md:p-4">
                <h3 className="text-base font-bold md:text-lg">{category.name}</h3>
                <p className="mt-1 hidden text-sm text-muted sm:block">{category.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-paper-2 py-14 md:py-20">
        <div className="wrap">
          <div data-reveal suppressHydrationWarning>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">How it works</p>
            <h2 className="display mt-1 text-3xl md:text-4xl">Three steps to a quotation</h2>
          </div>
          <ol className="steps mt-8 grid gap-3 md:grid-cols-3 md:gap-4">
            {[
              ["1", "Choose your service", "Pick a category, then the job you need printed or branded."],
              ["2", "Provide your requirements", "Select the published options, or send a brief for custom work."],
              ["3", "Get a quotation", "Download an instant quote, or wait for Profield to reply to your enquiry."],
            ].map(([step, title, copy], index) => (
              <li key={step} className="card relative z-10 p-5 md:p-6" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${index * 90}ms` }}>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-blue text-sm font-bold text-white">{step}</span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap py-14 md:py-20">
        <div className="mb-6 flex items-end justify-between gap-4" data-reveal suppressHydrationWarning>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Portfolio</p>
            <h2 className="display mt-1 text-3xl md:text-4xl">Featured work</h2>
          </div>
          <Link href="/portfolio" className="text-sm font-bold no-underline">View Our Work</Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3 md:gap-4">
          {portfolio.slice(0, 6).map((item, index) => (
            <figure key={item.id} className="card" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${Math.min(index, 5) * 70}ms` }}>
              <div className="card-media relative aspect-[4/3]">
                <Photo src={item.image_path} alt={item.title} className="object-cover" />
              </div>
              <figcaption className="px-4 py-3 text-sm font-bold">{item.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-blue py-14 text-white md:py-20">
        <div className="wrap grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[22px]" data-reveal suppressHydrationWarning>
            <Photo src="/images/about-team.jpg" alt="Finishing a printed signboard" className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
          </div>
          <div data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: "90ms" }}>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-white/90">About us</p>
            <h2 className="display mt-2 text-3xl md:text-4xl">Branding, signage and printing</h2>
            <p className="mt-4 leading-7 text-white/80">{settings.about}</p>
            <ul className="mt-4 list-disc space-y-1 pl-5 leading-7 text-white/80">
              {settings.difference.split(";").map((item) => item.trim()).filter(Boolean).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <Link href="/about" className="btn btn-ghost mt-6">About us</Link>
          </div>
        </div>
      </section>

      <section className="wrap py-14 md:py-20">
        <div data-reveal suppressHydrationWarning>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Contact</p>
          <h2 className="display mt-1 text-3xl md:text-4xl">Visit, call or WhatsApp</h2>
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="card p-5" data-reveal suppressHydrationWarning>
            <p className="font-bold">WhatsApp and phone</p>
            <div className="mt-3">
              <WhatsAppLink whatsapp={settings.whatsapp} label={`WhatsApp ${settings.phone}`} text="Hello Profield, I would like a quote." />
            </div>
            <p className="mt-3"><PhoneLink phone={settings.phone} /></p>
            {settings.phone_alt ? <p><PhoneLink phone={settings.phone_alt} /></p> : null}
            <p className="mt-5 font-bold">Opening hours</p>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted">{settings.hours}</p>
            <p className="mt-5 font-bold">Directions</p>
            <p className="mt-2 text-sm leading-6 text-muted">{settings.address}</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              <LinkedDirections text={settings.directions} phones={[settings.phone, settings.phone_alt]} />
            </p>
          </div>
          <div className="relative min-h-[360px] overflow-hidden rounded-[22px] border border-line" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: "90ms" }}>
            <iframe title="Map of Profield Company Branding in Jane Furse" src={mapSrc} className="absolute inset-0 h-full w-full border-0" loading="lazy" />
          </div>
        </div>
      </section>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <HomePage />
    </PageFrame>
  );
}
