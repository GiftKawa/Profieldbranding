import { getSettings } from "@/lib/catalog";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendStaffEmail(options: {
  to: string;
  subject: string;
  text: string;
  html: string;
}) {
  const key = process.env.RESEND_API_KEY?.trim() ?? "";
  const settings = await getSettings();
  const fromEmail = settings.invoice_from_email.trim().toLowerCase() || "noreply@profieldbranding.co.za";
  const fromName = settings.invoice_from_name.trim() || settings.business_name;
  if (!key) throw new Error("Staff email is not ready yet. The Resend key still needs to be added.");
  if (!fromEmail.endsWith("@profieldbranding.co.za")) {
    throw new Error("Staff email must be sent from an address on profieldbranding.co.za.");
  }

  const replyTo = settings.email.trim() || "riba.josias@gmail.com";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `${fromName.replace(/[<>"]/g, "")} <${fromEmail}>`,
      to: [options.to],
      reply_to: replyTo,
      subject: options.subject,
      text: options.text,
      html: options.html,
    }),
  });
  if (!response.ok) throw new Error("Could not send that staff email.");
}

export function staffActionEmail(options: {
  name: string;
  actionUrl: string;
  intro: string;
  button: string;
  expiry: string;
}) {
  const text = [
    `Hello ${options.name},`,
    "",
    options.intro,
    "",
    options.actionUrl,
    "",
    options.expiry,
    "",
    "If you were not expecting this email, you can ignore it.",
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;color:#1c2430;line-height:1.5;">
    <p>Hello ${escapeHtml(options.name)},</p>
    <p>${escapeHtml(options.intro)}</p>
    <p><a href="${escapeHtml(options.actionUrl)}">${escapeHtml(options.button)}</a></p>
    <p>${escapeHtml(options.expiry)}</p>
    <p>If you were not expecting this email, you can ignore it.</p>
  </div>`;
  return { text, html };
}
