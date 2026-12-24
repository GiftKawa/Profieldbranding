alter table staff_accounts add column if not exists password_set boolean not null default true;
