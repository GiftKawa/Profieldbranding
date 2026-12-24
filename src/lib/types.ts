export type QuoteMode = "instant" | "enquiry";
export type AnswerKind = "single" | "quantity" | "multi";

export type Settings = {
  business_name: string;
  tagline: string;
  about: string;
  difference: string;
  phone: string;
  phone_alt: string;
  whatsapp: string;
  email: string;
  address: string;
  directions: string;
  map_lat: number;
  map_lng: number;
  hours: string;
  quotation_terms: string;
  bank_name: string;
  account_name: string;
  account_number: string;
  branch_code: string;
  account_type: string;
  banking_note: string;
  invoice_from_email: string;
  invoice_from_name: string;
};

export type QuoteLine = {
  serviceId: number;
  serviceName: string;
  categoryName: string;
  quoteMode: QuoteMode;
  selections: { question: string; choice: string; price: string }[];
  total: string;
  priced: boolean;
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  summary: string;
  image_path: string;
  sort_order: number;
  published: boolean;
};

export type ChoiceSize = {
  id: number;
  choice_id: number;
  label: string;
  price_delta: string;
  sort_order: number;
};

export type Choice = {
  id: number;
  question_id: number;
  label: string;
  price_delta: string;
  sort_order: number;
  ask_quantity: boolean;
  sizes: ChoiceSize[];
};

export type Question = {
  id: number;
  service_id: number;
  prompt: string;
  help_text: string;
  sort_order: number;
  answer_kind: AnswerKind;
  choices: Choice[];
};

export type Service = {
  id: number;
  category_id: number;
  category_slug: string;
  category_name: string;
  slug: string;
  name: string;
  description: string;
  image_path: string;
  quote_mode: QuoteMode;
  base_price: string;
  published: boolean;
  sort_order: number;
  questions: Question[];
};

export type PortfolioItem = {
  id: number;
  category_id: number;
  category_slug: string;
  category_name: string;
  title: string;
  image_path: string;
  published: boolean;
  sort_order: number;
};

export type Quotation = {
  id: number;
  public_token: string;
  quote_number: string;
  service_id: number | null;
  service_name: string;
  category_name: string;
  selections: { question: string; choice: string; price: string }[];
  total: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  notes: string;
  terms: string;
  items: QuoteLine[];
  accepted_at: string | null;
  accepted_by: string;
  created_at: string;
};

export type Invoice = {
  id: number;
  public_token: string;
  invoice_number: string;
  quotation_id: number;
  quote_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  items: QuoteLine[];
  total: string;
  notes: string;
  terms: string;
  sent_to: string;
  sent_at: string | null;
  sent_by: string;
  created_by: string;
  created_at: string;
};

export type Enquiry = {
  id: number;
  service_id: number | null;
  service_name: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  message: string;
  status: "new" | "responded";
  response: string;
  created_at: string;
};
