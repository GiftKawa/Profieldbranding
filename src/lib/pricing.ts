import type { Service } from "./types";

export type QuoteSelection = {
  question: string;
  choice: string;
  price: string;
};

export function startingPrice(service: Service): number {
  if (service.quote_mode !== "instant") return 0;
  const base = Number(service.base_price);
  const minimums = service.questions.map((question) => {
    const prices = question.choices.map((choice) => Number(choice.price_delta));
    return prices.length ? Math.min(...prices) : 0;
  });
  return base + minimums.reduce((sum, price) => sum + price, 0);
}

export type PricedQuoteLine = {
  serviceId: number;
  serviceName: string;
  categoryName: string;
  quoteMode: Service["quote_mode"];
  selections: QuoteSelection[];
  total: string;
  priced: boolean;
};

export function priceQuoteItems(
  services: Service[],
  items: { serviceId: number; choiceIds: number[] }[],
): { lines: PricedQuoteLine[]; total: number; hasUnpriced: boolean } {
  if (items.length < 1) throw new Error("Choose at least one item.");
  if (items.length > 12) throw new Error("Choose up to 12 items.");

  const seen = new Set<number>();
  const lines: PricedQuoteLine[] = [];
  let total = 0;

  for (const item of items) {
    if (seen.has(item.serviceId)) throw new Error("Each item can be added once.");
    seen.add(item.serviceId);
    const service = services.find((entry) => entry.id === item.serviceId);
    if (!service) throw new Error("One of the selected items is not available.");

    if (service.quote_mode !== "instant") {
      lines.push({
        serviceId: service.id,
        serviceName: service.name,
        categoryName: service.category_name,
        quoteMode: service.quote_mode,
        selections: [],
        total: "0.00",
        priced: false,
      });
      continue;
    }

    const priced = calculateQuote(service, item.choiceIds);
    total += priced.total;
    lines.push({
      serviceId: service.id,
      serviceName: service.name,
      categoryName: service.category_name,
      quoteMode: service.quote_mode,
      selections: priced.selections,
      total: priced.total.toFixed(2),
      priced: true,
    });
  }

  return {
    lines,
    total: Math.round(total * 100) / 100,
    hasUnpriced: lines.some((line) => !line.priced),
  };
}

export function calculateQuote(service: Service, choiceIds: number[]): {
  total: number;
  selections: QuoteSelection[];
} {
  if (service.quote_mode !== "instant") {
    throw new Error("This service needs a custom enquiry.");
  }
  const selected = new Set(choiceIds);
  const selections: QuoteSelection[] = [];
  let total = Number(service.base_price);

  for (const question of service.questions) {
    const matches = question.choices.filter((choice) => selected.has(choice.id));
    if (matches.length !== 1) {
      throw new Error(`Choose one option for ${question.prompt}.`);
    }
    const choice = matches[0];
    total += Number(choice.price_delta);
    selections.push({
      question: question.prompt,
      choice: choice.label,
      price: Number(choice.price_delta).toFixed(2),
    });
  }

  const allowed = new Set(service.questions.flatMap((question) => question.choices.map((choice) => choice.id)));
  if ([...selected].some((id) => !allowed.has(id))) {
    throw new Error("One of the selected options is not available.");
  }

  return { total: Math.round(total * 100) / 100, selections };
}
