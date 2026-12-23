"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Settings } from "@/lib/types";

export function AdminSettings({ settings }: { settings: Settings }) {
  const router = useRouter();
  const [form, setForm] = useState({
    businessName: settings.business_name,
    tagline: settings.tagline,
    about: settings.about,
    difference: settings.difference,
    phone: settings.phone,
    phoneAlt: settings.phone_alt,
    whatsapp: settings.whatsapp,
    email: settings.email,
    address: settings.address,
    directions: settings.directions,
    mapLat: String(settings.map_lat),
    mapLng: String(settings.map_lng),
    hours: settings.hours,
    quotationTerms: settings.quotation_terms,
  });
  const [message, setMessage] = useState("");

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const body = (await response.json()) as { error?: string };
    setMessage(response.ok ? "Settings saved." : body.error ?? "Could not save settings.");
    if (response.ok) router.refresh();
  }

  return (
    <form className="card grid max-w-3xl gap-3 p-5" onSubmit={(event) => void save(event)}>
      <label className="field">Business name<input value={form.businessName} onChange={(event) => setForm({ ...form, businessName: event.target.value })} /></label>
      <label className="field">Tagline<input value={form.tagline} onChange={(event) => setForm({ ...form, tagline: event.target.value })} /></label>
      <label className="field">About<textarea rows={4} value={form.about} onChange={(event) => setForm({ ...form, about: event.target.value })} /></label>
      <label className="field">What makes Profield different<textarea rows={3} value={form.difference} onChange={(event) => setForm({ ...form, difference: event.target.value })} /></label>
      <label className="field">Phone<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
      <label className="field">Second phone<input value={form.phoneAlt} onChange={(event) => setForm({ ...form, phoneAlt: event.target.value })} /></label>
      <label className="field">WhatsApp number<input value={form.whatsapp} onChange={(event) => setForm({ ...form, whatsapp: event.target.value })} /></label>
      <label className="field">Email<input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
      <label className="field">Address<input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></label>
      <label className="field">Directions<textarea rows={3} value={form.directions} onChange={(event) => setForm({ ...form, directions: event.target.value })} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="field">Map latitude<input value={form.mapLat} onChange={(event) => setForm({ ...form, mapLat: event.target.value })} /></label>
        <label className="field">Map longitude<input value={form.mapLng} onChange={(event) => setForm({ ...form, mapLng: event.target.value })} /></label>
      </div>
      <label className="field">Opening hours<textarea rows={3} value={form.hours} onChange={(event) => setForm({ ...form, hours: event.target.value })} /></label>
      <label className="field">Quotation terms<textarea rows={4} value={form.quotationTerms} onChange={(event) => setForm({ ...form, quotationTerms: event.target.value })} /></label>
      {message ? <p className="text-sm font-bold">{message}</p> : null}
      <button type="submit" className="btn btn-primary">Save settings</button>
    </form>
  );
}
