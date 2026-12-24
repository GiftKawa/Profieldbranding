import { money } from "@/lib/format";
import { hasBankingDetails, invoiceLines } from "@/lib/quotation";
import type { Invoice, Settings } from "@/lib/types";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resendKey(): string {
  return process.env.RESEND_API_KEY?.trim() ?? "";
}

export function invoiceMailReady(): boolean {
  return resendKey().length > 0;
}

function lineText(invoice: Invoice): string {
  return invoiceLines(invoice)
    .map((line) => {
      const amount = line.priced ? money(line.total) : "To be confirmed";
      const details = line.selections.map((selection) => `  ${selection.question}: ${selection.choice}`).join("\n");
      return `${line.serviceName} · ${amount}${details ? `\n${details}` : ""}`;
    })
    .join("\n");
}

function bankingText(settings: Settings, invoiceNumber: string): string {
  if (!hasBankingDetails(settings)) {
    return `Banking details will be confirmed by ${settings.business_name}. Use ${invoiceNumber} as the payment reference once those details are supplied.`;
  }
  return [
    settings.bank_name ? `Bank: ${settings.bank_name}` : "",
    settings.account_name ? `Account name: ${settings.account_name}` : "",
    settings.account_number ? `Account number: ${settings.account_number}` : "",
    settings.branch_code ? `Branch code: ${settings.branch_code}` : "",
    settings.account_type ? `Account type: ${settings.account_type}` : "",
    `Payment reference: ${invoiceNumber}`,
    settings.banking_note,
  ]
    .filter(Boolean)
    .join("\n");
}

export function invoiceEmail(invoice: Invoice, settings: Settings, viewUrl: string) {
  const total = money(invoice.total);
  const subject = `Invoice ${invoice.invoice_number} from ${settings.business_name}`;
  const text = [
    `Hello ${invoice.customer_name},`,
    "",
    `${settings.business_name} has prepared invoice ${invoice.invoice_number} for quotation ${invoice.quote_number}.`,
    "",
    lineText(invoice),
    "",
    `Total: ${total}`,
    "",
    bankingText(settings, invoice.invoice_number),
    "",
    "Terms:",
    invoice.terms,
    "",
    `View and print the invoice: ${viewUrl}`,
    "",
    settings.address,
    settings.phone,
  ].join("\n");

  const lines = invoiceLines(invoice)
    .map((line) => {
      const details = line.selections
        .map((selection) => `<li>${escapeHtml(selection.question)}: ${escapeHtml(selection.choice)}</li>`)
        .join("");
      return `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #e5e1d8;">
          <strong>${escapeHtml(line.serviceName)}</strong>
          ${details ? `<ul style="margin:6px 0 0 18px;padding:0;">${details}</ul>` : ""}
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #e5e1d8;text-align:right;white-space:nowrap;">
          ${line.priced ? escapeHtml(money(line.total)) : "To be confirmed"}
        </td>
      </tr>`;
    })
    .join("");

  const html = `<div style="font-family:Arial,sans-serif;color:#1c2430;line-height:1.5;">
    <p>Hello ${escapeHtml(invoice.customer_name)},</p>
    <p>${escapeHtml(settings.business_name)} has prepared invoice <strong>${escapeHtml(invoice.invoice_number)}</strong> for quotation ${escapeHtml(invoice.quote_number)}.</p>
    <table style="width:100%;border-collapse:collapse;">${lines}</table>
    <p><strong>Total: ${escapeHtml(total)}</strong></p>
    <p>${escapeHtml(bankingText(settings, invoice.invoice_number)).replace(/\n/g, "<br>")}</p>
    <p><strong>Terms</strong><br>${escapeHtml(invoice.terms)}</p>
    <p><a href="${escapeHtml(viewUrl)}">View and print the invoice</a></p>
    <p>${escapeHtml(settings.address)}<br>${escapeHtml(settings.phone)}</p>
  </div>`;

  return { subject, text, html };
}

export async function sendInvoiceEmail(options: {
  invoice: Invoice;
  settings: Settings;
  to: string;
  viewUrl: string;
}) {
  const key = resendKey();
  const fromEmail = options.settings.invoice_from_email.trim().toLowerCase();
  const fromName = options.settings.invoice_from_name.trim() || options.settings.business_name;
  if (!key || !fromEmail) {
    throw new Error("Invoice email is not ready yet. The Resend key still needs to be added.");
  }
  if (!fromEmail.endsWith("@profieldbranding.co.za")) {
    throw new Error("The invoice sender must be an address on profieldbranding.co.za.");
  }

  const message = invoiceEmail(options.invoice, options.settings, options.viewUrl);
  const replyTo = options.settings.email.trim() || "riba.josias@gmail.com";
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
      subject: message.subject,
      text: message.text,
      html: message.html,
    }),
  });
  if (!response.ok) {
    throw new Error("Could not send that invoice email.");
  }
}
