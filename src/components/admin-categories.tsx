"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Category } from "@/lib/types";

const empty = {
  id: 0,
  name: "",
  slug: "",
  summary: "",
  imagePath: "/images/cat-printing.jpg",
  sortOrder: 10,
  published: true,
};

export function AdminCategories({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [form, setForm] = useState(empty);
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
    const response = await fetch("/api/admin/categories", {
      method: form.id ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const body = (await response.json()) as { id?: number; error?: string };
    if (!response.ok) {
      setError(body.error ?? "Could not save the category.");
      return;
    }
    if (!form.id && body.id) setForm((current) => ({ ...current, id: body.id! }));
    setStatus("Category saved.");
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="order-2 grid gap-3 lg:order-1">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={form.id === category.id}
            className="choice-card flex items-center justify-between p-4"
            onClick={() => {
              setError("");
              setStatus("");
              setForm({
                id: category.id,
                name: category.name,
                slug: category.slug,
                summary: category.summary,
                imagePath: category.image_path,
                sortOrder: category.sort_order,
                published: category.published,
              });
            }}
          >
            <span>
              <span className="block font-bold">{category.name}</span>
              <span className="text-sm text-muted">{category.published ? "Visible on the website" : "Hidden"}</span>
            </span>
            <span className="text-sm font-bold">{form.id === category.id ? "Editing" : "Edit"}</span>
          </button>
        ))}
      </div>
      <form className="card order-1 grid h-fit gap-3 p-4 lg:sticky lg:top-4 lg:order-2" onSubmit={(event) => void save(event)}>
        <h2 className="font-bold">{form.id ? "Edit category" : "Add category"}</h2>
        <label className="field">Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label className="field">Summary<input value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} /></label>
        <label className="field">Image path<input value={form.imagePath} onChange={(event) => setForm({ ...form, imagePath: event.target.value })} /></label>
        <label className="field">Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => event.target.files?.[0] && void upload(event.target.files[0])} /></label>
        <label className="field">Order<input type="number" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })} /></label>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} />
          Show on the website
        </label>
        {error ? <p className="text-sm font-bold text-red" role="alert">{error}</p> : null}
        {status ? <p className="text-sm font-bold" role="status">{status}</p> : null}
        <button type="submit" className="btn btn-primary">Save category</button>
      </form>
    </div>
  );
}
