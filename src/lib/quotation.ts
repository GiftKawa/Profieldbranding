import type { Invoice, QuoteLine, Quotation } from "./types";

export function quotationLines(quote: Quotation): QuoteLine[] {
  if (Array.isArray(quote.items) && quote.items.length > 0) return quote.items;
  return [
    {
      serviceId: quote.service_id ?? 0,
      serviceName: quote.service_name,
      categoryName: quote.category_name,
      quoteMode: "instant",
      selections: Array.isArray(quote.selections) ? quote.selections : [],
      total: quote.total,
      priced: true,
    },
  ];
}

export function invoiceLines(invoice: Invoice): QuoteLine[] {
  if (Array.isArray(invoice.items) && invoice.items.length > 0) return invoice.items;
  return [];
}

export function hasBankingDetails(settings: {
  bank_name: string;
  account_name: string;
  account_number: string;
  branch_code: string;
  account_type: string;
}): boolean {
  return [settings.bank_name, settings.account_name, settings.account_number, settings.branch_code, settings.account_type].some(
    (value) => value.trim().length > 0,
  );
}
