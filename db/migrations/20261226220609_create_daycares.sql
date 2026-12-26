-- Migration: create_daycares (version 20261226220609)
-- Applied to the self-hosted Postgres instance (nwflserver, opendaycare
-- database) via the opendaycare-postgres MCP apply_migration, recorded in
-- migrations.schema_migrations. Keep in sync: any new migration must be
-- applied via the MCP first and then mirrored here with the same version.

-- updated_at maintenance: plain trigger function replacing Supabase's
-- moddatetime extension (not available on vanilla Postgres).
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.daycares (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_updated_at
  before update on public.daycares
  for each row
  execute function public.set_updated_at();

-- Lock down app/readonly roles until policies exist (users/auth spec).
-- The table owner (opendaycare_admin) bypasses RLS.
alter table public.daycares enable row level security;

-- Seed the demo daycare
insert into public.daycares (name) values ('Guardería Sala Soles');
