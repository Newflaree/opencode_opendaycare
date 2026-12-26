# SPEC 08 — Tablas `auth_users` + `users` con sus enums

> **Estado:** Implemented
> **Depende on:** SPEC 07 (`public.daycares` ya existe con la guardería seed "Guardería Sala Soles")
> **Fecha:** 2026-12-26
> **Objetivo:** Crear los enums `user_role` y `user_status`, la tabla de credenciales `public.auth_users` y la tabla de perfil `public.users` (N usuarios → 1 daycare) vía migración MCP, con trigger de creación automática del perfil y seed de un usuario staff demo.

## Contexto

- La referencia de diseño (`07-DB-Schema`, sección 2 `users`) define el perfil vinculado a auth: `id` FK → `auth.users(id)` ON DELETE CASCADE, mismo UUID, y nota de implementación con trigger `AFTER INSERT` que crea la fila del perfil pasando `daycare_id`, `role` y `full_name` vía `raw_user_meta_data`.
- Eso es un apunte de la era Supabase. Aquí no hay auth gestionado: **la tabla de auth es app-owned** y se crea en esta spec (decisión del usuario), en `public.auth_users` — no existe el schema `auth` de Supabase ni se crea uno dedicado.
- `updated_at` se mantiene con la función compartida `public.set_updated_at()` ya creada por la migración baseline (`20261226220609_create_daycares`); esta spec solo adjunta triggers, no recrea la función.
- Todo lo persistido va en inglés; las etiquetas visibles se traducen en la UI.

## Alcance

**Dentro:**

- Una única migración `create_users` aplicada con `tools["postgres"].apply_migration` que crea:
  - Enum `public.user_role`: `staff` / `parent` / `admin`.
  - Enum `public.user_status`: `pending` / `active`.
  - `public.auth_users`: credenciales mínimas (`email` UNIQUE, `password_hash`, `raw_user_meta_data` jsonb, timestamps) con trigger `set_updated_at`.
  - `public.users`: perfil de dominio (`daycare_id` FK → `daycares`, `role`, `status` default `active`, `full_name`, `avatar_url`, preferencias de notificación, timestamps) con trigger `set_updated_at` e índice en `daycare_id`.
  - FK `users.id` → `auth_users(id)` ON DELETE CASCADE (SQL abajo).
  - Función `public.handle_new_auth_user()` + trigger `on_auth_user_created` en `auth_users` que crea la fila en `users` desde `raw_user_meta_data` (patrón de la referencia, adaptado).
  - `alter table ... enable row level security` en ambas tablas — **sin policies** (patrón SPEC 07).
  - Seed: un usuario staff demo de la guardería "Sala Soles" (María López, `maria@salasoles.demo`), insertado en `auth_users` con su meta — la fila de `users` la crea el trigger.
- Verificación vía MCP: `list_migrations`, `list_tables`, `execute_sql` (enums, RLS, policies, constraints, triggers, join del seed).
- Espejo local: `db/migrations/<version>_create_users.sql` con el SQL verbatim y la versión exacta devuelta por el MCP.

**Fuera de alcance (specs futuras):**

- Policies de RLS — llegan con la spec de auth (los roles app/readonly siguen sin ver filas, por diseño).
- Algoritmo de hash de contraseñas y flujo de login/activación — el hash seed es un placeholder.
- Campos de confirmación (email verified, etc.) y el flujo de invitations.
- Enum `relationship_type` — lo usan `parent_children` e `invitations`, llega con esas specs.
- Integración Next.js (consultar users desde la app).

## Modelo de datos

SQL exacto de la migración (nombre: `create_users`):

```sql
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
```

Convenciones aplicadas: PK `uuid` (`gen_random_uuid()` en `auth_users`; `users.id` hereda el UUID de auth, sin default), `timestamptz` para timestamps, todo en inglés.

## Plan de implementación

1. Cargar el skill `supabase-postgres-best-practices` antes de escribir/aplicar el SQL.
2. Aplicar `apply_migration({ name: "create_users", query: <SQL arriba> })` — la migración es transaccional: si algo falla, no queda nada a medias.
3. Espejar localmente el SQL verbatim en `db/migrations/<version>_create_users.sql` con la versión exacta devuelta por el MCP.
4. Verificar estructura con `list_tables({ schemas: ["public"], verbose: true })` → `auth_users` y `users`.
5. Verificar con `execute_sql` (read-only):
   - Enums: `select unnest(enum_range(null::public.user_role))` → `staff`, `parent`, `admin`; ídem `user_status` → `pending`, `active`.
   - RLS: `select relname, relrowsecurity from pg_class where relname in ('auth_users', 'users')` → ambas `true`; `select * from pg_policies` → cero policies sobre estas tablas.
   - Constraints: `pg_constraint` confirma FK `users.id → auth_users` con `ON DELETE CASCADE` y FK `users.daycare_id → daycares`.
   - Triggers: `pg_trigger` confirma `set_updated_at` en ambas tablas y `on_auth_user_created` en `auth_users`.
   - Seed (prueba end-to-end del trigger): join `auth_users ⋈ users ⋈ daycares` → 1 fila: María López, `staff`, `active`, daycare "Guardería Sala Soles", `email = maria@salasoles.demo`, `password_hash = 'pending-reset'`.

## Criterios de aceptación

- [x] `list_migrations` muestra la migración `create_users` aplicada sin errores.
- [x] `list_tables verbose` muestra `public.auth_users` (`id`, `email`, `password_hash`, `raw_user_meta_data`, `created_at`, `updated_at`) y `public.users` (`id`, `daycare_id`, `role`, `status`, `full_name`, `avatar_url`, `notify_on_post`, `daily_summary_enabled`, `created_at`, `updated_at`) con los tipos correctos.
- [x] `enum_range` devuelve exactamente `staff`/`parent`/`admin` para `user_role` y `pending`/`active` para `user_status`.
- [x] `relrowsecurity = true` para `auth_users` y `users`, y cero policies en `pg_policies` sobre ellas.
- [x] `pg_constraint` muestra la FK `users.id → auth_users(id)` con `ON DELETE CASCADE` y la FK `users.daycare_id → daycares(id)`.
- [x] `pg_trigger` muestra `set_updated_at` en ambas tablas y `on_auth_user_created` en `auth_users`.
- [x] El join del seed devuelve 1 fila: "María López", rol `staff`, status `active`, guardería "Guardería Sala Soles", `maria@salasoles.demo`, hash `pending-reset` — el trigger creó el perfil automáticamente.
- [x] `db/migrations/<version>_create_users.sql` existe con el SQL verbatim y la versión exacta del MCP.
- [x] El código de la app no cambia (solo DB remota + espejo local + este archivo).

## Decisiones tomadas y descartadas

1. **Tabla auth propia ahora** (elección del usuario): la referencia dice FK → `auth.users`, pero no hay auth; se crea `public.auth_users` mínima en esta spec y `users.id` referencia su UUID. Descartado: uuid suelto sin FK (invierte la dependencia con la spec de auth y difiere decisiones estructurales).
2. **`public.auth_users`, no schema `auth` dedicado**: los grants de `alter default privileges` ya cubren tablas nuevas en `public`; un schema nuevo exige grants de USAGE extra. El nombre deja claro que es auth propia (no Supabase).
3. **Columnas mínimas de auth**: `email` UNIQUE NOT NULL, `password_hash` NOT NULL, `raw_user_meta_data` jsonb default `{}`, timestamps. Descartado: `email_verified` y campos de confirmación — pertenecen a la spec de auth.
4. **Trigger `on_auth_user_created` + `raw_user_meta_data`**: replica el patrón de la referencia (perfil creado en el INSERT de auth). Descartado: función `SECURITY DEFINER` — en Supabase era necesaria por el schema aislado `auth`; aquí el invoker (owner hoy, rol app mañana) ya tiene grants por default privileges, y RLS se evalúa sobre él igual que sobre el INSERT principal.
5. **Solo enums `user_role` y `user_status`**: cada enum llega con la tabla que lo usa; `relationship_type` llega con `parent_children`/`invitations` (elección del usuario).
6. **`daycare_id` NOT NULL + índice `users_daycare_id_idx`** (elección del usuario): todo usuario pertenece a una guardería; el estado pre-signup se modela en `invitations`, no como usuario huérfano. Índice porque "usuarios por guardería" será el filtro dominante del feed/RLS.
7. **`status` default `active`**: según la referencia; `pending` queda reservado para el flujo de invitations. Seeds todos `active` (elección del usuario).
8. **Seed: un solo usuario staff** (elección del usuario): María López, `maria@salasoles.demo`. Descartado: admin + parent demo (llegan cuando sus flujos existan) y una fila `pending` (ejercitaría el enum sin flujo real detrás).
9. **`password_hash` placeholder `'pending-reset'`**: el algoritmo (bcrypt/argon2) lo decide la spec de auth; ningún login real usará esta fila. Descartado: bcrypt real vía pgcrypto — anticiparía el algoritmo.
10. **`full_name` NOT NULL, `avatar_url` nullable**: la referencia no especifica nullability; NOT NULL es el mínimo seguro (mismo criterio que `daycares.name` en SPEC 07).
11. **RLS activado sin policies en ambas tablas**: mismo patrón y justificación que SPEC 07; las policies llegan con la spec de auth, cuando exista modelo de ownership.

## Riesgos identificados

- `apply_migration` impacta directo el servidor compartido (no hay staging). Mitigación: migración transaccional, SQL mínimo, verificación inmediata.
- Un INSERT en `auth_users` con meta incompleta (sin `daycare_id`/`role`/`full_name`) hace fallar el trigger con error de FK/NOT NULL. Fail-fast aceptable; la spec de auth añadirá las validaciones del lado de la app.
- Mientras no haya policies, el rol `opendaycare_app` no puede INSERT en `auth_users` (RLS sin policies). Es el lock-down deliberado: cualquier wiring de login real exige la spec de auth primero.
- El hash placeholder en el seed podría confundir si alguien conecta un login antes de la spec de auth. El valor `'pending-reset'` es auto-descriptivo para mitigarlo.

## Lo que **no** está en esta spec

- Policies de RLS y flujo de login/activación (spec de auth).
- Enum `relationship_type` (specs de `parent_children`/`invitations`).
- Resto del schema (rooms, children, posts, …): una migración por tabla/spec.
- Integración Next.js con estas tablas.
