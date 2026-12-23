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
