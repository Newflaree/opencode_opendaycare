# SPEC 07 — Tabla `daycares` en Supabase (primera migración)

> **Estado:** Implemented
> **Depende on:** Ninguna (primera spec de capa DB; SPEC 01–06 son UI en memoria)
> **Fecha:** 2026-12-10
> **Objetivo:** Crear la tabla `public.daycares` (entidad raíz del schema) en el proyecto Supabase aplicando el patrón de migraciones vía MCP (`apply_migration`), con `updated_at` mantenido por trigger, RLS activado sin policies y seed de la guardería demo.

## Contexto

- El backend del app es Supabase (Postgres + Auth). El proyecto remoto está virgen: 0 migraciones registradas y schema `public` vacío (verificado vía MCP).
- No hay CLI de Supabase local ni carpeta `supabase/` en el repo; el patrón de migraciones disponible es el **MCP server**: `tools.supabase.apply_migration` registra cada migración con nombre y versión en el historial del proyecto.
- La referencia de diseño (`07-DB-Schema`) define `daycares` como entidad raíz: `id uuid` PK, `name text`, `created_at timestamptz`. La convención general del doc agrega `updated_at` — esta spec lo aplica con la extensión `moddatetime`.
- Todo lo persistido va en inglés; las etiquetas visibles se traducen en la UI.

## Alcance

**Dentro:**

- Una única migración `create_daycares` aplicada con `apply_migration` que crea:
  - `public.daycares`: `id`, `name`, `created_at`, `updated_at` (SQL abajo).
  - Trigger `set_updated_at` (extensión `moddatetime`) que mantiene `updated_at`.
  - `alter table public.daycares enable row level security` — **sin policies**.
  - Seed: fila "Guardería Sala Soles" (la del mockup).
- Verificación vía MCP: estructura (`list_tables`), RLS + seed (`execute_sql`), advisors de seguridad (`get_advisors`).

**Fuera de alcance (specs futuras):**

- Policies de RLS — se definen en la spec de `users`, cuando exista modelo de roles.
- Resto del schema (users, rooms, children, …): una migración por tabla/spec.
- Integración Next.js (cliente Supabase, env vars, server components).
- UI de gestión de guarderías.

## Modelo de datos

SQL exacto de la migración (nombre: `create_daycares`):

```sql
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
```

## Plan de implementación

1. Aplicar `apply_migration({ name: "create_daycares", query: <SQL arriba> })`.
2. Verificar estructura: `list_tables({ schemas: ["public"], verbose: true })`.
3. Verificar RLS + seed con `execute_sql`:
   - `select relname, relrowsecurity from pg_class where oid = 'public.daycares'::regclass;`
   - `select * from public.daycares;` → 1 fila "Guardería Sala Soles".
4. Verificar trigger con UPDATE de prueba (`update ... set name = name`) → `updated_at` avanza solo.
5. Correr advisors de seguridad y confirmar cero findings sobre `daycares`.

## Criterios de aceptación

- [x] `list_migrations` muestra la migración `create_daycares` aplicada sin errores.
- [x] `list_tables verbose` muestra `public.daycares` con `id uuid` (PK), `name text`, `created_at timestamptz`, `updated_at timestamptz`.
- [x] `relrowsecurity = true` para `daycares` y cero policies en `pg_policies`.
- [x] `select * from public.daycares` devuelve 1 fila: "Guardería Sala Soles" con id uuid y timestamps.
- [x] Un UPDATE de prueba hace que `updated_at` avance sin tocarlo manualmente (trigger `moddatetime` operando).
- [x] Advisors de seguridad no reportan findings sobre `daycares`. (aceptado con matiz: el único finding sobre la tabla es el INFO `rls_enabled_no_policy`, consecuencia deliberada de la decisión #3 — se cierra con la spec de `users`; el WARN `extension_in_public` sobre `moddatetime` deriva del SQL contractual, anotado para evaluarlo en specs futuras; los 2 WARN restantes son sobre `rls_auto_enable()`, función preexistente fuera de alcance.)
- [x] El código de la app no cambia (solo DB remota + este archivo de spec).

## Decisiones tomadas y descartadas

1. **Migraciones vía MCP `apply_migration`** (no CLI local): el repo no tiene CLI ni carpeta `supabase/`; el MCP registra historial versionado en el proyecto. Descartado: `execute_sql` suelto (no deja historial) y CLI (no instalado).
2. **`updated_at` + `moddatetime`** pese a que la referencia no lo lista en daycares: la convención general del doc lo pide; `moddatetime` es el mecanismo documentado por Supabase (menos SQL custom que una función propia).
3. **RLS activado sin policies**: mejor práctica en schema expuesto; bloquea anon/authenticated vía Data API; las policies llegan con `users`. Descartado: policy SELECT abierta (expone datos sin modelo de ownership) y no activar RLS (advisors lo marcan).
4. **Seed en la misma migración**: la guardería demo queda registrada y reproducible; specs futuras pueden referenciar su id.
5. **`name text not null` sin UNIQUE**: la referencia no especifica nullability; NOT NULL es el mínimo seguro; UNIQUE se descarta (modelo demo single-tenant).
6. **Alcance solo DB**: la integración con Next.js será su propia spec.

## Riesgos identificados

- `apply_migration` impacta directo el proyecto remoto (no hay staging local). Mitigación: SQL mínimo, `if not exists` donde aplica, verificación inmediata.
- El UPDATE de prueba del trigger deja `updated_at` ≠ `created_at` en la fila seed. Sin impacto funcional.
