"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PrepareInvoice({ quotationId, invoiceId }: { quotationId: number; invoiceId: number | null }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (invoiceId) {
    return (
      <a href={`/admin/invoices/${invoiceId}`} className="btn btn-line min-h-10 text-sm">
        Open invoice
      </a>
    );
  }

  async function prepare() {
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/invoices", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ quotationId }),
    });
    const body = (await response.json()) as { error?: string; id?: number };
    setPending(false);
    if (!response.ok || !body.id) {
      setError(body.error ?? "Could not prepare that invoice.");
      return;
    }
    router.push(`/admin/invoices/${body.id}`);
    router.refresh();
  }

  return (
    <div>
      <button type="button" className="btn btn-primary min-h-10 text-sm" disabled={pending} onClick={() => void prepare()}>
        {pending ? "Preparing…" : "Prepare invoice"}
      </button>
      {error ? <p className="mt-2 text-sm font-bold text-red">{error}</p> : null}
    </div>
  );
}
