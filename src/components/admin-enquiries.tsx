"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PhoneLink, WhatsAppLink } from "@/components/contact-links";
import { formatDate } from "@/lib/format";
import type { Enquiry } from "@/lib/types";

export function AdminEnquiries({ enquiries }: { enquiries: Enquiry[] }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [error, setError] = useState("");

  async function respond(id: number) {
    setError("");
    const response = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, response: drafts[id] ?? "" }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(body.error ?? "Could not save the response.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-3">
      {error ? <p className="text-sm font-bold text-red">{error}</p> : null}
      {enquiries.map((enquiry) => (
        <article key={enquiry.id} className="card p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-bold">{enquiry.customer_name}</p>
              <p className="text-sm text-muted"><PhoneLink phone={enquiry.customer_phone} />{enquiry.customer_email ? ` · ${enquiry.customer_email}` : ""}</p>
              <p className="text-sm text-muted">{enquiry.service_name || "General enquiry"} · {formatDate(enquiry.created_at)}</p>
            </div>
            <span className="rounded-full bg-paper-2 px-3 py-1 text-xs font-bold">{enquiry.status === "new" ? "New" : "Responded"}</span>
          </div>
          <p className="mt-3 text-sm leading-6">{enquiry.message}</p>
          {enquiry.response ? <p className="mt-3 rounded-xl bg-paper-2 p-3 text-sm">Response: {enquiry.response}</p> : null}
          <label className="field mt-3">
            Reply
            <textarea
              rows={3}
              value={drafts[enquiry.id] ?? enquiry.response}
              onChange={(event) => setDrafts((current) => ({ ...current, [enquiry.id]: event.target.value }))}
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary min-h-10 text-sm" onClick={() => void respond(enquiry.id)}>Save response</button>
            <WhatsAppLink
              whatsapp={enquiry.customer_phone}
              label="Reply on WhatsApp"
              text={drafts[enquiry.id] || enquiry.response || `Hello ${enquiry.customer_name}, thank you for contacting Profield Company Branding.`}
              className="btn btn-whatsapp min-h-10 text-sm"
            />
          </div>
        </article>
      ))}
      {enquiries.length === 0 ? <p className="text-sm text-muted">No enquiries yet.</p> : null}
    </div>
  );
}
