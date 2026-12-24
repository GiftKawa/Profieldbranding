"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SendInvoice({
  id,
  defaultEmail,
  mailReady,
  fromEmail,
}: {
  id: number;
  defaultEmail: string;
  mailReady: boolean;
  fromEmail: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState(defaultEmail);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const response = await fetch("/api/admin/invoices/send", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, email }),
    });
    const body = (await response.json()) as { error?: string; sentTo?: string };
    setPending(false);
    if (!response.ok) {
      setMessage(body.error ?? "Could not send that invoice.");
      return;
    }
    setMessage(`Invoice sent to ${body.sentTo}.`);
    router.refresh();
  }

  return (
    <form className="card grid max-w-xl gap-3 p-5" onSubmit={(event) => void send(event)}>
      <p className="text-sm text-muted">
        The invoice will come from {fromEmail}. Choose the email address that should receive it.
      </p>
      <label className="field">
        Send invoice to
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </label>
      {message ? (
        <p className="text-sm font-bold">{message}</p>
      ) : mailReady ? null : (
        <p className="text-sm font-bold">Invoice email is not ready yet. The Gmail app password still needs to be added.</p>
      )}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Sending…" : "Send invoice"}
      </button>
    </form>
  );
}
