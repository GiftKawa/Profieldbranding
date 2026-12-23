"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Category, Service } from "@/lib/types";

type DraftChoice = { label: string; priceDelta: string };
type DraftQuestion = { prompt: string; helpText: string; choices: DraftChoice[] };

function blank(categories: Category[]) {
  return {
    id: 0,
    categoryId: categories[0]?.id ?? 0,
    name: "",
    slug: "",
    description: "",
    imagePath: "/images/cat-printing.jpg",
    quoteMode: "enquiry" as "instant" | "enquiry",
    basePrice: "0",
    published: false,
    sortOrder: 1,
    questions: [] as DraftQuestion[],
  };
}

export function AdminServices({ categories, services }: { categories: Category[]; services: Service[] }) {
  const router = useRouter();
  const [form, setForm] = useState(() => blank(categories));
  const [error, setError] = useState("");

  function edit(service: Service) {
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
        choices: question.choices.map((choice) => ({ label: choice.label, priceDelta: choice.price_delta })),
      })),
    });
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
    const response = await fetch("/api/admin/services", {
      method: form.id ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(body.error ?? "Could not save the service.");
      return;
    }
    setForm(blank(categories));
    router.refresh();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="grid gap-3">
        {services.map((service) => (
          <button key={service.id} type="button" className="card p-4 text-left" onClick={() => edit(service)}>
            <span className="block font-bold">{service.name}</span>
            <span className="text-sm text-muted">
              {service.category_name} · {service.quote_mode === "instant" ? "Instant quote" : "Custom enquiry"} · {service.published ? "Published" : "Draft"}
            </span>
          </button>
        ))}
      </div>
      <form className="card grid h-fit gap-3 p-4" onSubmit={(event) => void save(event)}>
        <h2 className="font-bold">{form.id ? "Edit service" : "Add service"}</h2>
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
        <label className="field">Base price<input value={form.basePrice} onChange={(event) => setForm({ ...form, basePrice: event.target.value })} /></label>
        <div className="grid gap-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold">Questions and prices</p>
            <button
              type="button"
              className="text-sm font-bold"
              onClick={() => setForm({ ...form, questions: [...form.questions, { prompt: "", helpText: "", choices: [{ label: "", priceDelta: "0" }] }] })}
            >
              Add question
            </button>
          </div>
          {form.questions.map((question, questionIndex) => (
            <div key={questionIndex} className="rounded-2xl border border-line p-3">
              <input className="mb-2 w-full rounded-xl border border-line px-3 py-2" placeholder="Question" value={question.prompt} onChange={(event) => {
                const questions = [...form.questions];
                questions[questionIndex] = { ...question, prompt: event.target.value };
                setForm({ ...form, questions });
              }} />
              {question.choices.map((choice, choiceIndex) => (
                <div key={choiceIndex} className="mb-2 grid grid-cols-[1fr_90px] gap-2">
                  <input className="rounded-xl border border-line px-3 py-2" placeholder="Option" value={choice.label} onChange={(event) => {
                    const questions = [...form.questions];
                    const choices = [...question.choices];
                    choices[choiceIndex] = { ...choice, label: event.target.value };
                    questions[questionIndex] = { ...question, choices };
                    setForm({ ...form, questions });
                  }} />
                  <input className="rounded-xl border border-line px-3 py-2" placeholder="Price" value={choice.priceDelta} onChange={(event) => {
                    const questions = [...form.questions];
                    const choices = [...question.choices];
                    choices[choiceIndex] = { ...choice, priceDelta: event.target.value };
                    questions[questionIndex] = { ...question, choices };
                    setForm({ ...form, questions });
                  }} />
                </div>
              ))}
              <button type="button" className="text-sm font-bold" onClick={() => {
                const questions = [...form.questions];
                questions[questionIndex] = { ...question, choices: [...question.choices, { label: "", priceDelta: "0" }] };
                setForm({ ...form, questions });
              }}>Add option</button>
            </div>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} />
          Publish on the website
        </label>
        {error ? <p className="text-sm font-bold text-red">{error}</p> : null}
        <button type="submit" className="btn btn-primary">Save service</button>
      </form>
    </div>
  );
}
