import { LinkedDirections, PhoneLink, WhatsAppLink } from "@/components/contact-links";
import { PageFrame } from "@/components/page-frame";
import { getSettings } from "@/lib/catalog";

async function ContactPage() {
  const settings = await getSettings();
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${settings.map_lng - 0.02}%2C${settings.map_lat - 0.015}%2C${settings.map_lng + 0.02}%2C${settings.map_lat + 0.015}&layer=mapnik&marker=${settings.map_lat}%2C${settings.map_lng}`;
  const directions = `https://www.openstreetmap.org/directions?to=${settings.map_lat}%2C${settings.map_lng}`;

  return (
    <main className="wrap py-12 md:py-16">
      <div data-reveal suppressHydrationWarning>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">Contact</p>
        <h1 className="display mt-2 text-4xl md:text-5xl">Talk to Profield</h1>
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="card space-y-4 p-5" data-reveal suppressHydrationWarning>
          <div>
            <p className="font-bold">WhatsApp</p>
            <div className="mt-2">
              <WhatsAppLink whatsapp={settings.whatsapp} label={`WhatsApp ${settings.phone}`} text="Hello Profield, I would like a quote." />
            </div>
          </div>
          <div>
            <p className="font-bold">Phone</p>
            <p><PhoneLink phone={settings.phone} /></p>
            {settings.phone_alt ? <p><PhoneLink phone={settings.phone_alt} /></p> : null}
          </div>
          <div>
            <p className="font-bold">Facebook</p>
            <a href="https://www.facebook.com/profile.php?id=100067460181052" target="_blank" rel="noreferrer">Profield Company Branding on Facebook</a>
          </div>
          <div>
            <p className="font-bold">Opening hours</p>
            <p className="whitespace-pre-line text-sm leading-6 text-muted">{settings.hours}</p>
          </div>
          <div>
            <p className="font-bold">Map and directions</p>
            <p className="text-sm leading-6 text-muted">{settings.address}</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              <LinkedDirections text={settings.directions} phones={[settings.phone, settings.phone_alt]} />
            </p>
            <a className="btn btn-line mt-4" href={directions} target="_blank" rel="noreferrer">Get directions</a>
          </div>
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-[22px] border border-line" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: "90ms" }}>
          <iframe title="Map of Profield Company Branding" src={mapSrc} className="absolute inset-0 h-full w-full border-0" loading="lazy" />
        </div>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <PageFrame>
      <ContactPage />
    </PageFrame>
  );
}
