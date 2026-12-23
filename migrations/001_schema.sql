create table if not exists settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null,
  tagline text not null,
  about text not null,
  difference text not null,
  phone text not null,
  phone_alt text not null,
  whatsapp text not null,
  email text not null default '',
  address text not null,
  directions text not null,
  map_lat double precision not null,
  map_lng double precision not null,
  hours text not null,
  quotation_terms text not null,
  updated_at timestamptz not null default now()
);

create table if not exists categories (
  id serial primary key,
  slug text not null unique,
  name text not null,
  summary text not null,
  image_path text not null,
  sort_order integer not null default 0,
  published boolean not null default true
);

create table if not exists services (
  id serial primary key,
  category_id integer not null references categories(id),
  slug text not null unique,
  name text not null,
  description text not null,
  image_path text not null,
  quote_mode text not null check (quote_mode in ('instant', 'enquiry')),
  base_price numeric(12, 2) not null default 0,
  published boolean not null default false,
  sort_order integer not null default 0
);

create table if not exists service_questions (
  id serial primary key,
  service_id integer not null references services(id) on delete cascade,
  prompt text not null,
  help_text text not null default '',
  sort_order integer not null default 0
);

create table if not exists service_choices (
  id serial primary key,
  question_id integer not null references service_questions(id) on delete cascade,
  label text not null,
  price_delta numeric(12, 2) not null default 0,
  sort_order integer not null default 0
);

create table if not exists portfolio_items (
  id serial primary key,
  category_id integer not null references categories(id),
  title text not null,
  image_path text not null,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists media (
  id uuid primary key,
  mime text not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);

create table if not exists quotations (
  id serial primary key,
  public_token text not null unique,
  quote_number text not null unique,
  service_id integer references services(id),
  service_name text not null,
  category_name text not null,
  selections jsonb not null,
  total numeric(12, 2) not null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null default '',
  notes text not null default '',
  terms text not null,
  created_at timestamptz not null default now()
);

create table if not exists enquiries (
  id serial primary key,
  service_id integer references services(id),
  service_name text not null default '',
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new', 'responded')),
  response text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists services_category_idx on services (category_id);
create index if not exists questions_service_idx on service_questions (service_id);
create index if not exists choices_question_idx on service_choices (question_id);
create index if not exists portfolio_category_idx on portfolio_items (category_id);
create index if not exists quotations_created_idx on quotations (created_at desc);
create index if not exists enquiries_created_idx on enquiries (created_at desc);
