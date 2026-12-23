import { Suspense, type ReactNode } from "react";

export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="wrap py-16 text-sm text-muted">Loading…</div>}>
      {children}
    </Suspense>
  );
}
