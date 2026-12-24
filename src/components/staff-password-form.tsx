"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function StaffPasswordForm({
  token,
  purpose,
  name,
}: {
  token: string;
  purpose: "invite" | "reset";
  name: string;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, purpose, password, confirm }),
    });
    const body = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(body.error ?? "Could not save that password.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="display text-3xl">{purpose === "invite" ? "Set your password" : "Reset your password"}</h1>
      <p className="mt-3 leading-7 text-muted">
        {purpose === "invite"
          ? `Hello ${name}. Choose a password for your Profield staff account.`
          : `Hello ${name}. Choose a new password for your Profield staff account.`}
      </p>
      <form className="card mt-6 grid gap-4 p-5" onSubmit={(event) => void submit(event)}>
        <label className="field">
          New password
          <input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
        </label>
        <label className="field">
          Confirm password
          <input type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} minLength={8} required />
        </label>
        {error ? <p className="text-sm font-semibold text-red" role="alert">{error}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save password and sign in"}
        </button>
      </form>
    </main>
  );
}
