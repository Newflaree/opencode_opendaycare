-- Migration: create_daycares (version 20261210223346)
-- Mirrors the migration applied to the remote Supabase project via
-- MCP apply_migration (recorded in supabase_migrations.schema_migrations).
-- Keep in sync: any new migration must be applied remotely first and then
-- mirrored here with the same version timestamp.

-- updated_at maintenance (Supabase-documented mechanism)
create extension if not exists moddatetime;

-- Root entity
create table public.daycares (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_updated_at
  before update on public.daycares
  for each row
  execute procedure moddatetime(updated_at);

-- Lock down via Data API until policies exist (users spec)
alter table public.daycares enable row level security;

-- Seed the demo daycare
insert into public.daycares (name) values ('Guardería Sala Soles');
