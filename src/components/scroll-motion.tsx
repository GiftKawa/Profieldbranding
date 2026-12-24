"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function revealAll() {
  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
    element.classList.add("is-in");
  });
}

export function ScrollMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      root.classList.remove("motion-ready");
      revealAll();
      return;
    }

    root.classList.add("motion-ready");
    if (!("IntersectionObserver" in window)) {
      revealAll();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" },
    );

    const watch = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((element) => {
        observer.observe(element);
      });
    };

    watch();
    const mutations = new MutationObserver(watch);
    mutations.observe(document.body, { childList: true, subtree: true });
    const fallback = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) element.classList.add("is-in");
      });
    }, 1200);

    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.clearTimeout(fallback);
    };
  }, [pathname]);

  return null;
}
