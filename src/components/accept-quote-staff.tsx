"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AcceptQuoteStaff({ id, accepted }: { id: number; accepted: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (accepted) return null;

  async function accept() {
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/quotations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const body = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(body.error ?? "Could not accept that quotation.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button type="button" className="btn btn-primary min-h-10 text-sm" disabled={pending} onClick={() => void accept()}>
        {pending ? "Accepting…" : "Accept quotation"}
      </button>
      {error ? <p className="mt-2 text-sm font-bold text-red">{error}</p> : null}
    </div>
  );
}
