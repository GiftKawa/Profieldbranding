"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Category, PortfolioItem } from "@/lib/types";

export function AdminPortfolio({ categories, items }: { categories: Category[]; items: PortfolioItem[] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    id: 0,
    title: "",
    categoryId: categories[0]?.id ?? 0,
    imagePath: "/images/portfolio-event.jpg",
    published: true,
    sortOrder: 1,
  });
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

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
    const response = await fetch("/api/admin/portfolio", {
      method: form.id ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const body = (await response.json()) as { id?: number; error?: string };
    if (!response.ok) {
      setError(body.error ?? "Could not save the portfolio item.");
      return;
    }
    if (!form.id && body.id) setForm((current) => ({ ...current, id: body.id! }));
    setStatus("Portfolio item saved.");
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="order-2 grid gap-3 sm:grid-cols-2 lg:order-1">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={form.id === item.id}
            className="choice-card p-4"
            onClick={() => {
              setError("");
              setStatus("");
              setForm({
                id: item.id,
                title: item.title,
                categoryId: item.category_id,
                imagePath: item.image_path,
                published: item.published,
                sortOrder: item.sort_order,
              });
            }}
          >
            <span className="flex items-start justify-between gap-3">
              <span className="block font-bold">{item.title}</span>
              {form.id === item.id ? <span className="text-sm font-bold text-blue">Editing</span> : null}
            </span>
            <span className="text-sm text-muted">{item.category_name} · {item.published ? "Visible" : "Hidden"}</span>
          </button>
        ))}
      </div>
      <form className="card order-1 grid h-fit gap-3 p-4 lg:sticky lg:top-4 lg:order-2" onSubmit={(event) => void save(event)}>
        <h2 className="font-bold">{form.id ? "Edit work" : "Upload completed work"}</h2>
        <label className="field">Title<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
        <label className="field">
          Category
          <select value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: Number(event.target.value) })}>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="field">Image path<input value={form.imagePath} onChange={(event) => setForm({ ...form, imagePath: event.target.value })} /></label>
        <label className="field">Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => event.target.files?.[0] && void upload(event.target.files[0])} /></label>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} />
          Show in the portfolio
        </label>
        {error ? <p className="text-sm font-bold text-red" role="alert">{error}</p> : null}
        {status ? <p className="text-sm font-bold" role="status">{status}</p> : null}
        <button type="submit" className="btn btn-primary">Save portfolio item</button>
      </form>
    </div>
  );
}
