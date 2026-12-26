-- Migration: create_users (version 20261226232409)
-- Applied to the self-hosted Postgres instance (nwflserver, opendaycare
-- database) via the opendaycare-postgres MCP apply_migration, recorded in
-- migrations.schema_migrations. Keep in sync: any new migration must be
-- applied via the MCP first and then mirrored here with the same version.

-- Enums (only those used by users; relationship_type comes with
-- parent_children/invitations)
create type public.user_role as enum ('staff', 'parent', 'admin');
create type public.user_status as enum ('pending', 'active');

-- App-owned auth: credentials only, no domain data
create table public.auth_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  raw_user_meta_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_updated_at
  before update on public.auth_users
  for each row
  execute function public.set_updated_at();

-- Application profile: domain data only, same UUID as auth_users
create table public.users (
  id uuid primary key references public.auth_users(id) on delete cascade,
  daycare_id uuid not null references public.daycares(id),
  role public.user_role not null,
  status public.user_status not null default 'active',
  full_name text not null,
  avatar_url text,
  notify_on_post boolean not null default true,
  daily_summary_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index users_daycare_id_idx on public.users (daycare_id);

create trigger set_updated_at
  before update on public.users
  for each row
  execute function public.set_updated_at();

-- Profile auto-creation on signup (reference's Supabase pattern, adapted:
-- SECURITY DEFINER not needed — invoker grants come from
-- alter default privileges on the owner)
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
as $$
begin
  insert into public.users (id, daycare_id, role, full_name, avatar_url)
  values (
    new.id,
    (new.raw_user_meta_data->>'daycare_id')::uuid,
    (new.raw_user_meta_data->>'role')::public.user_role,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on public.auth_users
  for each row
  execute function public.handle_new_auth_user();

-- Lock down app/readonly roles until policies exist (auth spec).
-- The table owner (opendaycare_admin) bypasses RLS.
alter table public.auth_users enable row level security;
alter table public.users enable row level security;

-- Seed: one demo staff user for "Guardería Sala Soles".
-- password_hash is a placeholder — hashing algorithm is decided by the
-- auth spec. The users row is created by on_auth_user_created.
insert into public.auth_users (email, password_hash, raw_user_meta_data)
values (
  'maria@salasoles.demo',
  'pending-reset',
  jsonb_build_object(
    'daycare_id', (select id from public.daycares where name = 'Guardería Sala Soles'),
    'role', 'staff',
    'full_name', 'María López'
  )
);
