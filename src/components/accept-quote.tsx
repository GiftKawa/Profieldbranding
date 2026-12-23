"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AcceptQuote({ token, accepted }: { token: string; accepted: boolean }) {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (accepted) {
    return <p className="text-sm font-bold">This quotation has been accepted.</p>;
  }

  async function accept() {
    if (!agreed) {
      setError("Tick the box to accept the quotation and its terms.");
      return;
    }
    setPending(true);
    setError("");
    const response = await fetch("/api/quotes/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, acceptedTerms: true }),
    });
    const body = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(body.error ?? "The quotation could not be accepted.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-3">
      <label className="flex items-start gap-2 text-sm font-bold">
        <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
        I accept this quotation and the terms above.
      </label>
      {error ? <p className="text-sm font-bold text-red" role="alert">{error}</p> : null}
      <button type="button" className="btn btn-primary" disabled={pending} onClick={() => void accept()}>
        {pending ? "Accepting…" : "Accept quotation"}
      </button>
    </div>
  );
}
