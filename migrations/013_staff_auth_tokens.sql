create table if not exists staff_auth_tokens (
  id serial primary key,
  email text not null,
  purpose text not null check (purpose in ('invite', 'reset')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists staff_auth_tokens_email_idx on staff_auth_tokens (email, purpose, created_at desc);

alter table staff_auth_tokens enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on table public.staff_auth_tokens from anon, authenticated, public';
  end if;
  if exists (select 1 from pg_roles where rolname = 'profield_app') then
    grant select, insert, update, delete on table public.staff_auth_tokens to profield_app;
    grant usage, select on sequence staff_auth_tokens_id_seq to profield_app;
    drop policy if exists profield_app_all on public.staff_auth_tokens;
    create policy profield_app_all on public.staff_auth_tokens for all to profield_app using (true) with check (true);
  end if;
end $$;
