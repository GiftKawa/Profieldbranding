"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function StaffLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [needsPassword, setNeedsPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    if (needsPassword) {
      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, confirm }),
      });
      const data = (await response.json()) as { error?: string };
      setPending(false);
      if (!response.ok) {
        setError(data.error ?? "Could not save that password.");
        return;
      }
      router.refresh();
      return;
    }

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = (await response.json()) as { error?: string; needsPassword?: boolean };
    setPending(false);
    if (data.needsPassword) {
      setNeedsPassword(true);
      setPassword("");
      setConfirm("");
      return;
    }
    if (!response.ok) {
      setError(data.error ?? "Sign in failed.");
      return;
    }
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="display text-3xl">{needsPassword ? "Set your password" : "Staff sign in"}</h1>
      <p className="mt-3 leading-7 text-muted">
        {needsPassword
          ? "This is your first sign-in. Choose a password for this account."
          : "Sign in to accept quotations, reply to enquiries, or manage the website."}
      </p>
      <form className="card mt-6 grid gap-4 p-5" onSubmit={(event) => void submit(event)}>
        <label className="field">
          Email
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setNeedsPassword(false);
            }}
            required
          />
        </label>
        {needsPassword ? null : (
          <label className="field">
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
        )}
        {needsPassword ? (
          <>
            <label className="field">
              New password
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </label>
            <label className="field">
              Confirm password
              <input
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                minLength={8}
                required
              />
            </label>
          </>
        ) : null}
        {error ? <p className="text-sm font-semibold text-red" role="alert">{error}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Please wait…" : needsPassword ? "Save password and sign in" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
