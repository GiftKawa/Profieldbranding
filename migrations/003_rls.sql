alter table settings enable row level security;
alter table categories enable row level security;
alter table services enable row level security;
alter table service_questions enable row level security;
alter table service_choices enable row level security;
alter table portfolio_items enable row level security;
alter table media enable row level security;
alter table quotations enable row level security;
alter table enquiries enable row level security;
alter table schema_migrations enable row level security;

do $$
declare
  table_name text;
  tables text[] := array[
    'settings',
    'categories',
    'services',
    'service_questions',
    'service_choices',
    'portfolio_items',
    'media',
    'quotations',
    'enquiries',
    'schema_migrations'
  ];
begin
  foreach table_name in array tables loop
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on table public.%I from anon, authenticated, public', table_name);
    end if;

    if exists (select 1 from pg_roles where rolname = 'profield_app') then
      execute format(
        'grant select, insert, update, delete on table public.%I to profield_app',
        table_name
      );
      execute format('drop policy if exists profield_app_all on public.%I', table_name);
      execute format(
        'create policy profield_app_all on public.%I for all to profield_app using (true) with check (true)',
        table_name
      );
    end if;
  end loop;

  if exists (select 1 from pg_roles where rolname = 'profield_app') then
    grant usage, create on schema public to profield_app;
    grant usage, select on all sequences in schema public to profield_app;
  end if;
end $$;
