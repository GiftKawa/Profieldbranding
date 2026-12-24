"use client";

import { useMemo, useState } from "react";
import { Photo } from "@/components/photo";
import type { Category, PortfolioItem } from "@/lib/types";

export function PortfolioGallery({ categories, items }: { categories: Category[]; items: PortfolioItem[] }) {
  const [active, setActive] = useState("all");
  const visible = useMemo(
    () => (active === "all" ? items : items.filter((item) => item.category_slug === active)),
    [active, items],
  );

  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={active === "all"} className={`btn min-h-10 shrink-0 px-4 text-sm ${active === "all" ? "btn-ink" : "btn-line"}`} onClick={() => setActive("all")}>
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={active === category.slug}
            className={`btn min-h-10 shrink-0 px-4 text-sm ${active === category.slug ? "btn-ink" : "btn-line"}`}
            onClick={() => setActive(category.slug)}
          >
            {category.name}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="mt-8 text-sm text-muted">No photos in this category yet.</p>
      ) : null}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, index) => (
          <figure key={item.id} className="card" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${Math.min(index, 5) * 60}ms` }}>
            <div className="card-media relative aspect-[4/3]">
              <Photo src={item.image_path} alt={item.title} className="object-cover" />
            </div>
            <figcaption className="px-4 py-3">
              <p className="font-bold">{item.title}</p>
              <p className="text-sm text-muted">{item.category_name}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
