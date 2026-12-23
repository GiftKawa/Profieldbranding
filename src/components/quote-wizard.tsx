"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { money } from "@/lib/format";
import { calculateQuote } from "@/lib/pricing";
import type { Service } from "@/lib/types";

const steps = ["Service", "Options", "Price", "Details"];

export function QuoteWizard({
  services,
  enquiryServices,
  initialSlug,
}: {
  services: Service[];
  enquiryServices: Service[];
  initialSlug?: string;
}) {
  const router = useRouter();
  const initial = services.find((service) => service.slug === initialSlug) ?? null;
  const [step, setStep] = useState(initial ? 1 : 0);
  const [serviceId, setServiceId] = useState<number | null>(initial?.id ?? null);
  const [choices, setChoices] = useState<Record<number, number>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const service = services.find((item) => item.id === serviceId) ?? null;
  const choiceIds = useMemo(
    () => (service ? service.questions.map((question) => choices[question.id]).filter(Boolean) : []),
    [choices, service],
  );
  const priced = useMemo(() => {
    if (!service || choiceIds.length !== service.questions.length) return null;
    try {
      return calculateQuote(service, choiceIds);
    } catch {
      return null;
    }
  }, [choiceIds, service]);

  async function submit() {
    if (!service || !priced) return;
    setSaving(true);
    setError("");
    const response = await fetch("/api/quotes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        serviceId: service.id,
        choiceIds,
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
            <h2 className="text-xl font-bold">Choose service</h2>
            {services.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={serviceId === item.id}
                className="choice-card p-4"
                onClick={() => {
                  setServiceId(item.id);
                  setChoices({});
                }}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="block font-bold">{item.name}</span>
                  {serviceId === item.id ? <span className="text-sm font-bold text-red">Selected</span> : null}
                </span>
                <span className="text-sm text-muted">{item.category_name}</span>
              </button>
            ))}
            {enquiryServices.length ? (
              <p className="text-sm text-muted">
                Need a custom sign, banner or design?{" "}
                <Link href="/enquiry" className="font-bold">Send a custom enquiry</Link>.
              </p>
            ) : null}
            <button type="button" className="btn btn-primary mt-2" disabled={!service} onClick={() => setStep(1)}>
              Continue
            </button>
          </div>
        ) : null}

        {step === 1 && service ? (
          <div className="grid gap-5">
            <h2 className="text-xl font-bold">Choose options</h2>
            {service.questions.map((question) => (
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
            ))}
            <div className="flex gap-3">
              <button type="button" className="btn btn-line" onClick={() => setStep(0)}>Back</button>
              <button type="button" className="btn btn-primary" disabled={!priced} onClick={() => setStep(2)}>Review price</button>
            </div>
          </div>
        ) : null}

        {step === 2 && service && priced ? (
          <div>
            <h2 className="text-xl font-bold">Review calculated price</h2>
            <p className="mt-2 text-muted">{service.name}</p>
            <ul className="mt-4 space-y-2">
              {priced.selections.map((selection) => (
                <li key={selection.question} className="flex justify-between gap-4 border-b border-line py-2 text-sm">
                  <span>{selection.question}: {selection.choice}</span>
                  <span className="font-bold">{money(selection.price)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>{money(priced.total)}</span>
            </p>
            <div className="mt-6 flex gap-3">
              <button type="button" className="btn btn-line" onClick={() => setStep(1)}>Back</button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>Enter contact details</button>
            </div>
          </div>
        ) : null}

        {step === 3 && service ? (
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <h2 className="text-xl font-bold">Enter contact details</h2>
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
