import Link from "next/link";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/page-frame";
import { Photo } from "@/components/photo";
import { getService } from "@/lib/catalog";
import { money } from "@/lib/format";
import { startingPrice } from "@/lib/pricing";

async function ServicePage({ params }: { params: Promise<{ category: string; service: string }> }) {
  const { category, service: slug } = await params;
  const service = await getService(slug, true);
  if (!service || service.category_slug !== category) notFound();

  return (
    <main className="wrap py-12 md:py-16">
      <div data-reveal suppressHydrationWarning>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue">{service.category_name}</p>
        <h1 className="display mt-2 text-4xl md:text-5xl">{service.name}</h1>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[22px]" data-reveal suppressHydrationWarning>
          <Photo src={service.image_path} alt={service.name} className="object-cover" sizes="(max-width: 1024px) 100vw, 55vw" />
        </div>
        <div data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: "90ms" }}>
          <p className="leading-7 text-ink-soft">{service.description}</p>
          {service.questions.length ? (
            <div className="mt-6">
              <h2 className="font-bold">Available options</h2>
              <ul className="mt-3 space-y-3">
                {service.questions.map((question) => (
                  <li key={question.id} className="card p-4">
                    <p className="font-bold">{question.prompt}</p>
                    {question.help_text ? <p className="mt-1 text-sm text-muted">{question.help_text}</p> : null}
                    {question.answer_kind === "quantity" ? (
                      <p className="mt-2 text-sm">Enter how many on the quotation.</p>
                    ) : (
                      <p className="mt-2 text-sm">
                        {question.choices.map((choice) => {
                          const sizes = choice.sizes.length ? ` (${choice.sizes.map((size) => size.label).join(", ")})` : "";
                          return `${choice.label}${sizes}${Number(choice.price_delta) ? ` · ${money(choice.price_delta)}` : ""}`;
                        }).join("  ·  ")}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3">
            {service.quote_mode === "instant" ? (
              <Link href={`/quote?service=${service.slug}`} className="btn btn-primary">
                {startingPrice(service) > 0 ? `Instant Quote · from ${money(startingPrice(service))}` : "Get a quotation"}
              </Link>
            ) : (
              <Link href={`/enquiry?service=${service.slug}`} className="btn btn-primary">
                Custom Enquiry
              </Link>
            )}
            <Link href={`/services/${service.category_slug}`} className="btn btn-line">Back to {service.category_name}</Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function Page({ params }: { params: Promise<{ category: string; service: string }> }) {
  return (
    <PageFrame>
      <ServicePage params={params} />
    </PageFrame>
  );
}
