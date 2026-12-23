"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { money } from "@/lib/format";
import { priceQuoteItems } from "@/lib/pricing";
import type { Service } from "@/lib/types";

const steps = ["Items", "Options", "Price", "Details"];

export function QuoteWizard({
  services,
  initialSlug,
}: {
  services: Service[];
  initialSlug?: string;
}) {
  const router = useRouter();
  const initial = services.find((service) => service.slug === initialSlug) ?? null;
  const [step, setStep] = useState(0);
  const [selectedIds, setSelectedIds] = useState<number[]>(initial ? [initial.id] : []);
  const [choices, setChoices] = useState<Record<number, number>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const selected = services.filter((service) => selectedIds.includes(service.id));
  const priced = useMemo(() => {
    if (selected.length === 0) return null;
    try {
      return priceQuoteItems(
        services,
        selected.map((service) => ({
          serviceId: service.id,
          choiceIds: service.questions.map((question) => choices[question.id]).filter(Boolean),
        })),
      );
    } catch {
      return null;
    }
  }, [choices, selected, services]);

  function toggle(serviceId: number) {
    setSelectedIds((current) => (
      current.includes(serviceId) ? current.filter((id) => id !== serviceId) : [...current, serviceId]
    ));
  }

  async function submit() {
    if (!priced) return;
    setSaving(true);
    setError("");
    const response = await fetch("/api/quotes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        items: selected.map((service) => ({
          serviceId: service.id,
          choiceIds: service.questions.map((question) => choices[question.id]).filter(Boolean),
        })),
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        notes,
      }),
    });
    const data = (await response.json()) as { token?: string; error?: string };
    setSaving(false);
    if (!response.ok || !data.token) {
      setError(data.error ?? "The quotation could not be saved.");
      return;
    }
    router.push(`/quotations/${data.token}`);
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[220px_1fr]">
      <ol className="flex gap-2 overflow-x-auto lg:grid lg:content-start">
        {steps.map((label, index) => (
          <li key={label} className={`shrink-0 rounded-full px-3 py-2 text-sm font-bold ${index === step ? "bg-ink text-white" : "bg-white text-muted"}`}>
            {index + 1}. {label}
          </li>
        ))}
      </ol>
      <div className="card p-5">
        {step === 0 ? (
          <div className="grid gap-3">
            <h2 className="text-xl font-bold">Choose items</h2>
            <p className="text-sm text-muted">Select every item for this quotation. You can add more than one.</p>
            {services.map((item) => {
              const active = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  className="choice-card p-4"
                  onClick={() => toggle(item.id)}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="block font-bold">{item.name}</span>
                    {active ? <span className="text-sm font-bold text-red">Selected</span> : null}
                  </span>
                  <span className="text-sm text-muted">
                    {item.category_name} · {item.quote_mode === "instant" ? "Instant price" : "Price on enquiry"}
                  </span>
                </button>
              );
            })}
            {selected.length ? (
              <p className="text-sm font-bold">Selected for this quote: {selected.map((item) => item.name).join(", ")}</p>
            ) : null}
            <button type="button" className="btn btn-primary mt-2" disabled={selected.length === 0} onClick={() => setStep(1)}>
              Continue
            </button>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-6">
            <h2 className="text-xl font-bold">Choose options</h2>
            <p className="text-sm font-bold">Selected for this quote: {selected.map((item) => item.name).join(", ")}</p>
            {selected.map((service) => (
              <section key={service.id} className="grid gap-3">
                <h3 className="font-bold">{service.name}</h3>
                {service.quote_mode === "enquiry" ? (
                  <p className="text-sm text-muted">Profield will confirm the price for this item.</p>
                ) : (
                  service.questions.map((question) => (
                    <fieldset key={question.id} className="grid gap-2">
                      <legend className="font-bold">{question.prompt}</legend>
                      {question.help_text ? <p className="text-sm text-muted">{question.help_text}</p> : null}
                      {question.choices.map((choice) => (
                        <label
                          key={choice.id}
                          className={`choice-card flex items-center justify-between gap-3 px-4 py-3 ${choices[question.id] === choice.id ? "is-selected" : ""}`}
                        >
                          <span className="flex items-center gap-3">
                            <input
                              type="radio"
                              name={`q-${question.id}`}
                              checked={choices[question.id] === choice.id}
                              onChange={() => setChoices((current) => ({ ...current, [question.id]: choice.id }))}
                            />
                            {choice.label}
                          </span>
                          <span className="text-sm font-bold">{money(choice.price_delta)}</span>
                        </label>
                      ))}
                    </fieldset>
                  ))
                )}
              </section>
            ))}
            <div className="flex gap-3">
              <button type="button" className="btn btn-line" onClick={() => setStep(0)}>Back</button>
              <button type="button" className="btn btn-primary" disabled={!priced} onClick={() => setStep(2)}>Review price</button>
            </div>
          </div>
        ) : null}

        {step === 2 && priced ? (
          <div>
            <h2 className="text-xl font-bold">Review calculated price</h2>
            <p className="mt-2 text-sm font-bold">Selected for this quote: {priced.lines.map((line) => line.serviceName).join(", ")}</p>
            <div className="mt-4 grid gap-4">
              {priced.lines.map((line) => (
                <section key={line.serviceId}>
                  <p className="font-bold">{line.serviceName}</p>
                  {line.priced ? (
                    <ul className="mt-2 space-y-2">
                      {line.selections.map((selection) => (
                        <li key={`${line.serviceId}-${selection.question}`} className="flex justify-between gap-4 border-b border-line py-2 text-sm">
                          <span>{selection.question}: {selection.choice}</span>
                          <span className="font-bold">{money(selection.price)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-muted">Price on enquiry.</p>
                  )}
                  <p className="mt-2 flex justify-between text-sm font-bold">
                    <span>Item total</span>
                    <span>{line.priced ? money(line.total) : "To be confirmed"}</span>
                  </p>
                </section>
              ))}
            </div>
            <p className="mt-4 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>{money(priced.total)}</span>
            </p>
            {priced.hasUnpriced ? (
              <p className="mt-2 text-sm text-muted">The total covers the priced items only. Enquiry items are confirmed by Profield.</p>
            ) : null}
            <div className="mt-6 flex gap-3">
              <button type="button" className="btn btn-line" onClick={() => setStep(1)}>Back</button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>Enter contact details</button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <h2 className="text-xl font-bold">Enter contact details</h2>
            <p className="text-sm font-bold">Selected for this quote: {selected.map((item) => item.name).join(", ")}</p>
            <label className="field">Name<input value={name} onChange={(event) => setName(event.target.value)} required /></label>
            <label className="field">Phone<input value={phone} onChange={(event) => setPhone(event.target.value)} required /></label>
            <label className="field">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label className="field">Notes<textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
            {error ? <p className="text-sm font-bold text-red">{error}</p> : null}
            <div className="flex gap-3">
              <button type="button" className="btn btn-line" onClick={() => setStep(2)}>Back</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Create quotation"}</button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}
