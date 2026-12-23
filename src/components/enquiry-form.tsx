"use client";

import { useState } from "react";
import type { Service } from "@/lib/types";

export function EnquiryForm({ services, initialServiceId }: { services: Service[]; initialServiceId: number | null }) {
  const [serviceId, setServiceId] = useState(initialServiceId ? String(initialServiceId) : "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        serviceId: serviceId ? Number(serviceId) : null,
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        message,
      }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "The enquiry could not be sent.");
      return;
    }
    setStatus("Thank you. Profield has received your enquiry.");
  }

  if (status) return <p className="card mt-8 p-5 font-bold">{status}</p>;

  return (
    <form className="card mt-8 grid max-w-xl gap-4 p-5" onSubmit={(event) => void submit(event)}>
      <label className="field">
        Service
        <select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
          <option value="">General enquiry</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>{service.name}</option>
          ))}
        </select>
      </label>
      <label className="field">Name<input value={name} onChange={(event) => setName(event.target.value)} required /></label>
      <label className="field">Phone<input value={phone} onChange={(event) => setPhone(event.target.value)} required /></label>
      <label className="field">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label className="field">Requirements<textarea rows={5} value={message} onChange={(event) => setMessage(event.target.value)} required /></label>
      {error ? <p className="text-sm font-bold text-red">{error}</p> : null}
      <button type="submit" className="btn btn-primary">Send enquiry</button>
    </form>
  );
}
