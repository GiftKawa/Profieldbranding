alter table staff_accounts add column if not exists role text;
update staff_accounts set role = 'admin' where role is null or role = '';
alter table staff_accounts alter column role set default 'employee';
alter table staff_accounts alter column role set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'staff_accounts_role_check'
  ) then
    alter table staff_accounts
      add constraint staff_accounts_role_check check (role in ('admin', 'employee'));
  end if;
end $$;

alter table quotations add column if not exists accepted_by text not null default '';

create table if not exists staff_notifications (
  id serial primary key,
  kind text not null check (kind in ('enquiry', 'quotation', 'quotation_accepted')),
  title text not null,
  body text not null,
  href text not null,
  created_at timestamptz not null default now()
);

create table if not exists staff_notification_reads (
  notification_id integer not null references staff_notifications(id) on delete cascade,
  staff_email text not null,
  read_at timestamptz not null default now(),
  primary key (notification_id, staff_email)
);

create index if not exists staff_notifications_created_idx on staff_notifications (created_at desc);

insert into staff_notifications (kind, title, body, href, created_at)
select 'enquiry', 'New enquiry', customer_name || ' · ' || coalesce(nullif(service_name, ''), 'General enquiry'), '/admin/enquiries', created_at
from enquiries
where status = 'new'
  and not exists (select 1 from staff_notifications where kind = 'enquiry');

insert into staff_notifications (kind, title, body, href, created_at)
select 'quotation', 'New quotation', quote_number || ' · ' || customer_name, '/admin/quotations', created_at
from quotations
where created_at > now() - interval '7 days'
  and not exists (select 1 from staff_notifications where kind = 'quotation');

alter table staff_notifications enable row level security;
alter table staff_notification_reads enable row level security;

do $$
declare
  table_name text;
  tables text[] := array['staff_notifications', 'staff_notification_reads'];
begin
  foreach table_name in array tables loop
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on table public.%I from anon, authenticated, public', table_name);
    end if;
    if exists (select 1 from pg_roles where rolname = 'profield_app') then
      execute format('grant select, insert, update, delete on table public.%I to profield_app', table_name);
      execute format('drop policy if exists profield_app_all on public.%I', table_name);
      execute format(
        'create policy profield_app_all on public.%I for all to profield_app using (true) with check (true)',
        table_name
      );
    end if;
  end loop;

  if exists (select 1 from pg_roles where rolname = 'profield_app') then
    grant usage, select on sequence staff_notifications_id_seq to profield_app;
  end if;
end $$;
