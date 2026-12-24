alter table settings add column if not exists invoice_from_email text not null default 'riba.josias@gmail.com';
alter table settings add column if not exists invoice_from_name text not null default 'Profield Company Branding';

update settings
set invoice_from_email = 'riba.josias@gmail.com'
where id = 1 and trim(invoice_from_email) = '';

update settings
set invoice_from_name = 'Profield Company Branding'
where id = 1 and trim(invoice_from_name) = '';

create table if not exists invoices (
  id serial primary key,
  public_token text not null unique,
  invoice_number text not null unique,
  quotation_id integer not null unique references quotations(id),
  quote_number text not null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null default '',
  items jsonb not null default '[]'::jsonb,
  total numeric(12, 2) not null,
  notes text not null default '',
  terms text not null,
  sent_to text not null default '',
  sent_at timestamptz,
  sent_by text not null default '',
  created_by text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists invoices_created_idx on invoices (created_at desc);

alter table invoices enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on table public.invoices from anon, authenticated, public';
  end if;
  if exists (select 1 from pg_roles where rolname = 'profield_app') then
    grant select, insert, update, delete on table public.invoices to profield_app;
    grant usage, select on sequence invoices_id_seq to profield_app;
    drop policy if exists profield_app_all on public.invoices;
    create policy profield_app_all on public.invoices for all to profield_app using (true) with check (true);
  end if;
end $$;
