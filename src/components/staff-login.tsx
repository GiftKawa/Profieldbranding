"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function StaffLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forgot, setForgot] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    setNotice("");

    if (forgot) {
      const response = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      setPending(false);
      if (!response.ok) {
        setError(data.error ?? "Could not send that email.");
        return;
      }
      setNotice(data.message ?? "If that staff email is registered, a password email has been sent.");
      return;
    }

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = (await response.json()) as { error?: string; needsInvite?: boolean; message?: string };
    setPending(false);
    if (data.needsInvite) {
      setNotice(data.message ?? "Check your email for the invite link to set your password and sign in.");
      setPassword("");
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
      <h1 className="display text-3xl">{forgot ? "Forgot password" : "Staff sign in"}</h1>
      <p className="mt-3 leading-7 text-muted">
        {forgot
          ? "Enter your staff email. If the account is registered, we will send a link to set a new password."
          : "Sign in to accept quotations, reply to enquiries, or manage the website. New staff set a password from the invite email."}
      </p>
      <form className="card mt-6 grid gap-4 p-5" onSubmit={(event) => void submit(event)}>
        <label className="field">
          Email
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        {forgot ? null : (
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
        {error ? <p className="text-sm font-semibold text-red" role="alert">{error}</p> : null}
        {notice ? <p className="text-sm font-semibold" role="status">{notice}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Please wait…" : forgot ? "Send password email" : "Sign in"}
        </button>
        <button
          className="text-left text-sm font-bold text-red"
          type="button"
          onClick={() => {
            setForgot((value) => !value);
            setError("");
            setNotice("");
            setPassword("");
          }}
        >
          {forgot ? "Back to sign in" : "Forgot password"}
        </button>
      </form>
    </main>
  );
}
