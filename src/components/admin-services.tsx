"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Category, Service } from "@/lib/types";

type DraftSize = { label: string; priceDelta: string };
type DraftChoice = { label: string; priceDelta: string; askQuantity: boolean; sizes: DraftSize[] };
type DraftQuestion = {
  prompt: string;
  helpText: string;
  answerKind: "single" | "quantity" | "multi";
  choices: DraftChoice[];
};

function blankChoice(): DraftChoice {
  return { label: "", priceDelta: "0", askQuantity: false, sizes: [] };
}

function blank(categories: Category[]) {
  return {
    id: 0,
    categoryId: categories[0]?.id ?? 0,
    name: "",
    slug: "",
    description: "",
    imagePath: "/images/cat-printing.jpg",
    quoteMode: "instant" as "instant" | "enquiry",
    basePrice: "0",
    published: false,
    sortOrder: 1,
    questions: [] as DraftQuestion[],
  };
}

export function AdminServices({ categories, services }: { categories: Category[]; services: Service[] }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(() => blank(categories));
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function showForm() {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function edit(service: Service) {
    setError("");
    setStatus("");
    setForm({
      id: service.id,
      categoryId: service.category_id,
      name: service.name,
      slug: service.slug,
      description: service.description,
      imagePath: service.image_path,
      quoteMode: service.quote_mode,
      basePrice: service.base_price,
      published: service.published,
      sortOrder: service.sort_order,
      questions: service.questions.map((question) => ({
        prompt: question.prompt,
        helpText: question.help_text,
        answerKind: question.answer_kind === "quantity" || question.answer_kind === "multi" ? question.answer_kind : "single",
        choices: question.choices.map((choice) => ({
          label: choice.label,
          priceDelta: choice.price_delta,
          askQuantity: choice.ask_quantity,
          sizes: choice.sizes.map((size) => ({ label: size.label, priceDelta: size.price_delta })),
        })),
      })),
    });
    showForm();
  }

  async function upload(file: File) {
    const data = new FormData();
    data.set("file", file);
    const response = await fetch("/api/admin/upload", { method: "POST", body: data });
    const body = (await response.json()) as { path?: string; error?: string };
    if (!response.ok || !body.path) {
      setError(body.error ?? "Upload failed.");
      return;
    }
    setForm((current) => ({ ...current, imagePath: body.path! }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setStatus("");
    const response = await fetch("/api/admin/services", {
      method: form.id ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const body = (await response.json()) as { id?: number; error?: string };
    if (!response.ok) {
      setError(body.error ?? "Could not save the service.");
      return;
    }
    if (!form.id && body.id) setForm((current) => ({ ...current, id: body.id! }));
    setStatus("Service and prices saved.");
    router.refresh();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <div className="order-2 grid gap-3 xl:order-1">
        {services.map((service) => (
          <button
            key={service.id}
            type="button"
            aria-pressed={form.id === service.id}
            className="choice-card p-4"
            onClick={() => edit(service)}
          >
            <span className="flex items-start justify-between gap-3">
              <span className="block font-bold">{service.name}</span>
              {form.id === service.id ? <span className="text-sm font-bold text-blue">Editing</span> : null}
            </span>
            <span className="text-sm text-muted">
              {service.category_name} · {service.quote_mode === "instant" ? "Instant quote" : "Custom enquiry"} · {service.published ? "Published" : "Draft"}
            </span>
          </button>
        ))}
      </div>
      <form
        ref={formRef}
        className="card order-1 grid h-fit gap-3 overflow-y-auto p-4 xl:sticky xl:top-4 xl:order-2 xl:max-h-[calc(100vh-2rem)]"
        onSubmit={(event) => void save(event)}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-bold">{form.id ? "Edit service" : "Add service"}</h2>
          {form.id ? (
            <button
              type="button"
              className="text-sm font-bold"
              onClick={() => {
                setForm(blank(categories));
                setError("");
                setStatus("");
              }}
            >
              New service
            </button>
          ) : null}
        </div>
        <label className="field">
          Category
          <select value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: Number(event.target.value) })}>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="field">Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label className="field">Description<textarea rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <label className="field">Image path<input value={form.imagePath} onChange={(event) => setForm({ ...form, imagePath: event.target.value })} /></label>
        <label className="field">Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => event.target.files?.[0] && void upload(event.target.files[0])} /></label>
        <label className="field">
          Quote type
          <select value={form.quoteMode} onChange={(event) => setForm({ ...form, quoteMode: event.target.value as "instant" | "enquiry" })}>
            <option value="instant">Instant quote</option>
            <option value="enquiry">Custom enquiry</option>
          </select>
        </label>
        <label className="field">Base price (R)<input inputMode="decimal" value={form.basePrice} onChange={(event) => setForm({ ...form, basePrice: event.target.value })} /></label>
        <div className="grid gap-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold">Questions and prices</p>
            <button
              type="button"
              className="text-sm font-bold"
              onClick={() => setForm({ ...form, questions: [...form.questions, { prompt: "", helpText: "", answerKind: "single", choices: [blankChoice()] }] })}
            >
              Add question
            </button>
          </div>
          <p className="text-sm text-muted">
            A fixed option adds its price once. A quantity question charges the base price for each item. An option that asks how many charges its price, and any size price, for each one. Custom enquiries do not use these prices.
          </p>
          {form.questions.map((question, questionIndex) => (
            <div key={questionIndex} className="rounded-2xl border border-line p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-sm font-bold">Question {questionIndex + 1}</p>
                <button
                  type="button"
                  className="text-sm font-bold"
                  onClick={() => setForm({ ...form, questions: form.questions.filter((_, index) => index !== questionIndex) })}
                >
                  Remove question
                </button>
              </div>
              <input className="mb-2 w-full rounded-xl border border-line px-3 py-2" placeholder="Question" value={question.prompt} onChange={(event) => {
                const questions = [...form.questions];
                questions[questionIndex] = { ...question, prompt: event.target.value };
                setForm({ ...form, questions });
              }} />
              <input className="mb-2 w-full rounded-xl border border-line px-3 py-2" placeholder="Help text" value={question.helpText} onChange={(event) => {
                const questions = [...form.questions];
                questions[questionIndex] = { ...question, helpText: event.target.value };
                setForm({ ...form, questions });
              }} />
              <label className="field mb-2">
                Answer
                <select
                  value={question.answerKind}
                  onChange={(event) => {
                    const questions = [...form.questions];
                    const answerKind = event.target.value as DraftQuestion["answerKind"];
                    questions[questionIndex] = {
                      ...question,
                      answerKind,
                      choices: answerKind === "quantity" ? [] : (question.choices.length ? question.choices : [blankChoice()]),
                    };
                    setForm({ ...form, questions });
                  }}
                >
                  <option value="single">One option</option>
                  <option value="quantity">How many</option>
                  <option value="multi">Several options, each with a quantity</option>
                </select>
              </label>
              {question.answerKind === "quantity" ? (
                <p className="text-sm text-muted">The customer enters a quantity. The base price is charged for each one.</p>
              ) : question.choices.map((choice, choiceIndex) => (
                <div key={choiceIndex} className="mb-3 rounded-xl border border-line p-2">
                  <div className="grid grid-cols-[1fr_96px_auto] items-end gap-2">
                    <label className="field">
                      Option
                      <input value={choice.label} onChange={(event) => {
                        const questions = [...form.questions];
                        const choices = [...question.choices];
                        choices[choiceIndex] = { ...choice, label: event.target.value };
                        questions[questionIndex] = { ...question, choices };
                        setForm({ ...form, questions });
                      }} />
                    </label>
                    <label className="field">
                      Price (R)
                      <input inputMode="decimal" value={choice.priceDelta} onChange={(event) => {
                        const questions = [...form.questions];
                        const choices = [...question.choices];
                        choices[choiceIndex] = { ...choice, priceDelta: event.target.value };
                        questions[questionIndex] = { ...question, choices };
                        setForm({ ...form, questions });
                      }} />
                    </label>
                    <button
                      type="button"
                      className="mb-2 text-sm font-bold"
                      onClick={() => {
                        const questions = [...form.questions];
                        questions[questionIndex] = {
                          ...question,
                          choices: question.choices.filter((_, index) => index !== choiceIndex),
                        };
                        setForm({ ...form, questions });
                      }}
                    >
                      Remove
                    </button>
                  </div>
                  <label className="mt-2 flex items-center gap-2 text-sm font-bold">
                    <input
                      type="checkbox"
                      checked={choice.askQuantity || question.answerKind === "multi"}
                      disabled={question.answerKind === "multi"}
                      onChange={(event) => {
                        const questions = [...form.questions];
                        const choices = [...question.choices];
                        choices[choiceIndex] = { ...choice, askQuantity: event.target.checked };
                        questions[questionIndex] = { ...question, choices };
                        setForm({ ...form, questions });
                      }}
                    />
                    Ask how many of this option
                  </label>
                  {choice.sizes.map((size, sizeIndex) => (
                    <div key={sizeIndex} className="mt-2 grid grid-cols-[1fr_96px_auto] items-end gap-2">
                      <label className="field">
                        Size
                        <input value={size.label} onChange={(event) => {
                          const questions = [...form.questions];
                          const choices = [...question.choices];
                          const sizes = [...choice.sizes];
                          sizes[sizeIndex] = { ...size, label: event.target.value };
                          choices[choiceIndex] = { ...choice, sizes };
                          questions[questionIndex] = { ...question, choices };
                          setForm({ ...form, questions });
                        }} />
                      </label>
                      <label className="field">
                        Price (R)
                        <input inputMode="decimal" value={size.priceDelta} onChange={(event) => {
                          const questions = [...form.questions];
                          const choices = [...question.choices];
                          const sizes = [...choice.sizes];
                          sizes[sizeIndex] = { ...size, priceDelta: event.target.value };
                          choices[choiceIndex] = { ...choice, sizes };
                          questions[questionIndex] = { ...question, choices };
                          setForm({ ...form, questions });
                        }} />
                      </label>
                      <button
                        type="button"
                        className="mb-2 text-sm font-bold"
                        onClick={() => {
                          const questions = [...form.questions];
                          const choices = [...question.choices];
                          choices[choiceIndex] = { ...choice, sizes: choice.sizes.filter((_, index) => index !== sizeIndex) };
                          questions[questionIndex] = { ...question, choices };
                          setForm({ ...form, questions });
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="mt-2 text-sm font-bold"
                    onClick={() => {
                      const questions = [...form.questions];
                      const choices = [...question.choices];
                      choices[choiceIndex] = { ...choice, sizes: [...choice.sizes, { label: "", priceDelta: "0" }] };
                      questions[questionIndex] = { ...question, choices };
                      setForm({ ...form, questions });
                    }}
                  >
                    Add size
                  </button>
                </div>
              ))}
              {question.answerKind === "quantity" ? null : (
                <button type="button" className="text-sm font-bold" onClick={() => {
                  const questions = [...form.questions];
                  questions[questionIndex] = { ...question, choices: [...question.choices, blankChoice()] };
                  setForm({ ...form, questions });
                }}>Add option</button>
              )}
            </div>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} />
          Publish on the website
        </label>
        {error ? <p className="text-sm font-bold text-red" role="alert">{error}</p> : null}
        {status ? <p className="text-sm font-bold" role="status">{status}</p> : null}
        <button type="submit" className="btn btn-primary">Save service</button>
      </form>
    </div>
  );
}
