alter table settings add column if not exists bank_name text not null default '';
alter table settings add column if not exists account_name text not null default '';
alter table settings add column if not exists account_number text not null default '';
alter table settings add column if not exists branch_code text not null default '';
alter table settings add column if not exists account_type text not null default '';
alter table settings add column if not exists banking_note text not null default '';

alter table quotations add column if not exists items jsonb not null default '[]'::jsonb;
alter table quotations add column if not exists accepted_at timestamptz;
