create table if not exists staff_accounts (
  id serial primary key,
  email text not null unique,
  password_hash text not null,
  display_name text not null,
  created_at timestamptz not null default now()
);

alter table staff_accounts enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table public.staff_accounts from anon, authenticated, public;
  end if;

  if exists (select 1 from pg_roles where rolname = 'profield_app') then
    grant select, insert, update, delete on table public.staff_accounts to profield_app;
    grant usage, select on sequence staff_accounts_id_seq to profield_app;
    drop policy if exists profield_app_all on public.staff_accounts;
    create policy profield_app_all on public.staff_accounts
      for all to profield_app using (true) with check (true);
  end if;
end $$;
