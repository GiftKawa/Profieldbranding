alter table service_questions add column if not exists answer_kind text not null default 'single';
alter table service_choices add column if not exists ask_quantity boolean not null default false;

create table if not exists service_choice_sizes (
  id serial primary key,
  choice_id integer not null references service_choices(id) on delete cascade,
  label text not null,
  price_delta numeric(12, 2) not null default 0,
  sort_order integer not null default 0
);

create index if not exists choice_sizes_choice_idx on service_choice_sizes (choice_id);

alter table service_choice_sizes enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table public.service_choice_sizes from anon, authenticated, public;
  end if;

  if exists (select 1 from pg_roles where rolname = 'profield_app') then
    grant select, insert, update, delete on table public.service_choice_sizes to profield_app;
    grant usage, select on sequence service_choice_sizes_id_seq to profield_app;
    drop policy if exists profield_app_all on public.service_choice_sizes;
    create policy profield_app_all on public.service_choice_sizes
      for all to profield_app using (true) with check (true);
  end if;
end $$;

update services
set quote_mode = 'instant',
    description = 'Printed business cards for a person or a team. Enter the quantity, the options and the size for an automatic quotation.'
where slug = 'business-card-print';

insert into service_questions (service_id, prompt, help_text, sort_order, answer_kind)
select s.id, v.prompt, v.help_text, v.sort_order, v.answer_kind
from (values
  ('business-card-print', 'How many business cards?', 'Enter the number of cards for this quotation.', 1, 'quantity'),
  ('business-card-print', 'Stock', 'Select each stock you need and enter how many cards of that stock.', 2, 'multi'),
  ('business-card-print', 'Finish', 'Select each finish you need and enter how many cards of that finish.', 3, 'multi')
) as v(service_slug, prompt, help_text, sort_order, answer_kind)
join services s on s.slug = v.service_slug
where not exists (
  select 1 from service_questions q where q.service_id = s.id and q.prompt = v.prompt
);

insert into service_choices (question_id, label, price_delta, sort_order, ask_quantity)
select q.id, v.label, 0, v.sort_order, true
from (values
  ('business-card-print', 'Stock', 'Standard stock', 1),
  ('business-card-print', 'Stock', 'Premium stock', 2),
  ('business-card-print', 'Finish', 'Matt', 1),
  ('business-card-print', 'Finish', 'Gloss', 2)
) as v(service_slug, prompt, label, sort_order)
join services s on s.slug = v.service_slug
join service_questions q on q.service_id = s.id and q.prompt = v.prompt
where not exists (
  select 1 from service_choices c where c.question_id = q.id and c.label = v.label
);

insert into service_choice_sizes (choice_id, label, price_delta, sort_order)
select c.id, v.label, 0, v.sort_order
from (values
  ('Standard stock', '90 × 50 mm', 1),
  ('Standard stock', '85 × 55 mm', 2),
  ('Standard stock', '55 × 55 mm', 3),
  ('Premium stock', '90 × 50 mm', 1),
  ('Premium stock', '85 × 55 mm', 2),
  ('Premium stock', '55 × 55 mm', 3)
) as v(choice_label, label, sort_order)
join service_choices c on c.label = v.choice_label
join service_questions q on q.id = c.question_id and q.prompt = 'Stock'
join services s on s.id = q.service_id and s.slug = 'business-card-print'
where not exists (
  select 1 from service_choice_sizes z where z.choice_id = c.id and z.label = v.label
);
