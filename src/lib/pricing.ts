import type { AnswerKind, Choice, Question, Service } from "./types";

export type QuoteSelection = {
  question: string;
  choice: string;
  price: string;
};

export type QuoteOptionAnswer = {
  choiceId: number;
  quantity?: number;
  sizeId?: number | null;
};

export type QuoteItemRequest = {
  serviceId: number;
  choiceIds?: number[];
  quantities?: { questionId: number; quantity: number }[];
  options?: QuoteOptionAnswer[];
};

export function questionKind(question: Question): AnswerKind {
  if (question.answer_kind === "quantity" || question.answer_kind === "multi") return question.answer_kind;
  return "single";
}

export function usesQuantityPricing(service: Service): boolean {
  return service.questions.some((question) => questionKind(question) !== "single");
}

function choiceUnitPrice(choice: Choice): number {
  const sizePrices = choice.sizes.map((size) => Number(size.price_delta));
  const size = sizePrices.length ? Math.min(...sizePrices) : 0;
  return Number(choice.price_delta) + size;
}

export function startingPrice(service: Service): number {
  if (service.quote_mode !== "instant") return 0;
  const base = Number(service.base_price);
  const minimums = service.questions.map((question) => {
    if (questionKind(question) === "quantity") return 0;
    const prices = question.choices.map((choice) => choiceUnitPrice(choice));
    return prices.length ? Math.min(...prices) : 0;
  });
  const unit = base + minimums.reduce((sum, price) => sum + price, 0);
  return Math.round(unit * 100) / 100;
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

function wholeQuantity(value: unknown, label: string): number {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) {
    throw new Error(`Enter how many ${label}, from 1 to 100000.`);
  }
  return quantity;
}

function calculatePackedQuote(service: Service, choiceIds: number[]): {
  total: number;
  selections: QuoteSelection[];
} {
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

function calculateQuantityQuote(service: Service, item: QuoteItemRequest): {
  total: number;
  selections: QuoteSelection[];
} {
  const quantityAnswers = new Map((item.quantities ?? []).map((entry) => [entry.questionId, entry.quantity]));
  const optionAnswers = new Map((item.options ?? []).map((entry) => [entry.choiceId, entry]));
  const choiceIds = new Set(item.choiceIds ?? []);
  const allowedChoices = new Set(service.questions.flatMap((question) => question.choices.map((choice) => choice.id)));
  const allowedQuestions = new Set(service.questions.map((question) => question.id));

  for (const id of choiceIds) {
    if (!allowedChoices.has(id)) throw new Error("One of the selected options is not available.");
  }
  for (const id of optionAnswers.keys()) {
    if (!allowedChoices.has(id)) throw new Error("One of the selected options is not available.");
  }
  for (const id of quantityAnswers.keys()) {
    if (!allowedQuestions.has(id)) throw new Error("One of the quantities is not available.");
  }

  const quantityQuestion = service.questions.find((question) => questionKind(question) === "quantity");
  const cardQuantity = quantityQuestion
    ? wholeQuantity(quantityAnswers.get(quantityQuestion.id), service.name.toLowerCase())
    : 1;
  const base = Number(service.base_price);
  let total = base * cardQuantity;
  const selections: QuoteSelection[] = [];

  if (quantityQuestion) {
    selections.push({
      question: quantityQuestion.prompt,
      choice: String(cardQuantity),
      price: (base * cardQuantity).toFixed(2),
    });
  }

  for (const question of service.questions) {
    const kind = questionKind(question);
    if (kind === "quantity") continue;

    if (kind === "single") {
      const matches = question.choices.filter((choice) => choiceIds.has(choice.id) || optionAnswers.has(choice.id));
      if (matches.length !== 1) throw new Error(`Choose one option for ${question.prompt}.`);
      const choice = matches[0];
      total += Number(choice.price_delta);
      selections.push({
        question: question.prompt,
        choice: choice.label,
        price: Number(choice.price_delta).toFixed(2),
      });
      continue;
    }

    const selected = question.choices.filter((choice) => optionAnswers.has(choice.id) || choiceIds.has(choice.id));
    if (selected.length === 0) throw new Error(`Select at least one option for ${question.prompt}.`);

    let optionTotal = 0;
    let counted = false;
    for (const choice of selected) {
      const answer = optionAnswers.get(choice.id);
      const quantity = choice.ask_quantity
        ? wholeQuantity(answer?.quantity, choice.label.toLowerCase())
        : 1;
      if (choice.ask_quantity) {
        optionTotal += quantity;
        counted = true;
      }

      let sizeLabel = "";
      let sizePrice = 0;
      if (choice.sizes.length > 0) {
        const size = choice.sizes.find((entry) => entry.id === Number(answer?.sizeId));
        if (!size) throw new Error(`Choose a size for ${choice.label}.`);
        sizeLabel = ` · ${size.label}`;
        sizePrice = Number(size.price_delta);
      }

      const line = (Number(choice.price_delta) + sizePrice) * quantity;
      total += line;
      const quantityLabel = choice.ask_quantity ? ` · ${quantity}` : "";
      selections.push({
        question: question.prompt,
        choice: `${choice.label}${quantityLabel}${sizeLabel}`,
        price: line.toFixed(2),
      });
    }

    if (counted && quantityQuestion && optionTotal !== cardQuantity) {
      throw new Error(`The quantities for ${question.prompt} must add up to ${cardQuantity}.`);
    }
  }

  return { total: Math.round(total * 100) / 100, selections };
}

export function calculateQuote(service: Service, item: QuoteItemRequest | number[]): {
  total: number;
  selections: QuoteSelection[];
} {
  if (service.quote_mode !== "instant") {
    throw new Error("This service needs a custom enquiry.");
  }
  const request = Array.isArray(item) ? { serviceId: service.id, choiceIds: item } : item;
  if (usesQuantityPricing(service)) return calculateQuantityQuote(service, request);
  return calculatePackedQuote(service, request.choiceIds ?? []);
}

export function priceQuoteItems(
  services: Service[],
  items: QuoteItemRequest[],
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

    const priced = calculateQuote(service, item);
    const hasAmount = priced.total > 0;
    if (hasAmount) total += priced.total;
    lines.push({
      serviceId: service.id,
      serviceName: service.name,
      categoryName: service.category_name,
      quoteMode: service.quote_mode,
      selections: priced.selections,
      total: priced.total.toFixed(2),
      priced: hasAmount,
    });
  }

  return {
    lines,
    total: Math.round(total * 100) / 100,
    hasUnpriced: lines.some((line) => !line.priced),
  };
}
