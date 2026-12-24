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
    bankName: settings.bank_name ?? "",
    accountName: settings.account_name ?? "",
    accountNumber: settings.account_number ?? "",
    branchCode: settings.branch_code ?? "",
    accountType: settings.account_type ?? "",
    bankingNote: settings.banking_note ?? "",
    invoiceFromEmail: settings.invoice_from_email ?? "riba.josias@gmail.com",
    invoiceFromName: settings.invoice_from_name ?? "Profield Company Branding",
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
      <label className="field">Invoice sender name<input value={form.invoiceFromName} onChange={(event) => setForm({ ...form, invoiceFromName: event.target.value })} /></label>
      <label className="field">Invoice sender email<input type="email" value={form.invoiceFromEmail} onChange={(event) => setForm({ ...form, invoiceFromEmail: event.target.value })} /></label>
      <p className="text-sm text-muted">Invoices are sent from this address. It can be changed later. Sending currently uses the Gmail account set up for the site.</p>
      <label className="field">Address<input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></label>
      <label className="field">Directions<textarea rows={3} value={form.directions} onChange={(event) => setForm({ ...form, directions: event.target.value })} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="field">Map latitude<input value={form.mapLat} onChange={(event) => setForm({ ...form, mapLat: event.target.value })} /></label>
        <label className="field">Map longitude<input value={form.mapLng} onChange={(event) => setForm({ ...form, mapLng: event.target.value })} /></label>
      </div>
      <label className="field">Opening hours<textarea rows={3} value={form.hours} onChange={(event) => setForm({ ...form, hours: event.target.value })} /></label>
      <label className="field">Quotation terms<textarea rows={4} value={form.quotationTerms} onChange={(event) => setForm({ ...form, quotationTerms: event.target.value })} /></label>
      <p className="text-sm text-muted">Add the banking details customers should see when they download or accept a quotation. Leave these blank until the account details are agreed.</p>
      <label className="field">Bank name<input value={form.bankName} onChange={(event) => setForm({ ...form, bankName: event.target.value })} /></label>
      <label className="field">Account name<input value={form.accountName} onChange={(event) => setForm({ ...form, accountName: event.target.value })} /></label>
      <label className="field">Account number<input value={form.accountNumber} onChange={(event) => setForm({ ...form, accountNumber: event.target.value })} /></label>
      <label className="field">Branch code<input value={form.branchCode} onChange={(event) => setForm({ ...form, branchCode: event.target.value })} /></label>
      <label className="field">Account type<input value={form.accountType} onChange={(event) => setForm({ ...form, accountType: event.target.value })} /></label>
      <label className="field">Banking note<textarea rows={3} value={form.bankingNote} onChange={(event) => setForm({ ...form, bankingNote: event.target.value })} /></label>
      {message ? <p className="text-sm font-bold">{message}</p> : null}
      <button type="submit" className="btn btn-primary">Save settings</button>
    </form>
  );
}
