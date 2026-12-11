<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Commands

- Package manager is **npm** (`package-lock.json`). Ignore the README's yarn/pnpm/bun suggestions — it is unmodified create-next-app boilerplate.
- `npm run dev`, `npm run build`, `npm run start`.
- `npm run lint` — ESLint 9 flat config (`eslint-config-next` core-web-vitals + TypeScript).
- No test suite and no standalone typecheck script exist; `npm run build` is the type gate.

## Stack quirks

- Tailwind v4 is wired through `turbopack.rules` in `next.config.ts` — there is no `postcss.config` or `tailwind.config`. Theme tokens live in `@theme` in `app/globals.css`.
- `cacheComponents` and `partialPrefetching` are enabled in `next.config.ts`, so data-fetching/caching behavior differs from stock Next.js — check the bundled docs before writing server-component code.
- Single App Router entrypoint: `app/layout.tsx` + `app/page.tsx` (scaffold state; no route groups yet).

## Design references

- `references/pantallas/*.dc.html` are the Spanish HTML mockups of the target app (feed, niños, login, avisos, …). Build the UI against them; `references/screenshots/*.png` are supporting captures.
- UI copy is Spanish, matching the mockups.

## Workflow: specs

- Features follow the spec-driven method. Skills live in `.agents/skills/` (`spec`, `spec-impl`, `supabase`, `supabase-postgres-best-practices`), pinned in `skills-lock.json`.
- `/spec` writes numbered specs to `specs/` (folder is created on first use). `/spec-impl` only implements a spec whose `**Status:**` means Approved, and creates a branch named after the spec.
- `/verify-spec` (`.opencode/commands/verify-spec.md`) verifies a spec's acceptance criteria: it takes the spec as number (`01`), slug (`home-feed`) or path, and with no argument it lists specs and asks. It runs in the current session via the `spec-verifier` agent (`.opencode/agents/spec-verifier.md`).
- The `spec-verifier` agent classifies each criterion (static/code/visual/behavior) and verifies it with real evidence: `npm run lint` + `npm run build`, code inspection checked against current Next.js docs (Context7 + `node_modules/next/dist/docs/`), and Playwright against `references/pantallas/*.dc.html` (screenshots go in `.playwright-mcp/`). It fixes minor failures in code (English) and marks the spec's checkboxes; structural failures stay unchecked and are reported instead of improvised. With every criterion passing it sets the spec status to "Implemented". It does not commit or push.
- Workflow per spec: `/spec` → approve → `/spec-impl` (branch) → `/verify-spec` → user decides merge/versioning.
- Reply in the same language as the user's prompt; specs and mockups are Spanish.

## Supabase

- The app's backend is Supabase (Postgres + Auth). Two skills from `supabase/agent-skills` are installed in `.agents/skills/` and pinned in `skills-lock.json`:
  - `supabase` — Supabase guidance (client setup, Auth, RLS, Edge Functions, Realtime, debugging). Load it for ANY task involving Supabase.
  - `supabase-postgres-best-practices` — Postgres rules for schema design, migrations, RLS, indexes, triggers, and query performance. Load it BEFORE creating or altering tables/columns, writing SQL, or changing anything that lives in Postgres.
- Database schema reference: the target schema (tables, columns, references) is documented in the `07-DB-Schema` project reference (`opendaycare-database-schema.md`). It is design-only — `public.daycares` is already implemented (SPEC 07); the rest arrives table-by-table via future specs.
- **Migration policy — ALWAYS use migrations for ANY database change.** Every time the database is manipulated (schema changes, DDL, seeds, data fixes), the change goes through a migration applied via MCP `tools.supabase.apply_migration` (`snake_case` name, full SQL in the call). Never make persistent changes with loose `execute_sql` — `execute_sql` is only for read-only inspection and verification (`select`, `pg_class`, `pg_policies`, …).
- After applying a migration, mirror it locally in `supabase/migrations/<version>_<name>.sql` with the same version timestamp reported by the remote history (`supabase_migrations.schema_migrations`), verbatim SQL. The remote history and the local files must stay in sync; specs document the contractual SQL.
- The Supabase MCP server is connected (tools under `tools["supabase"]` in Code Mode `execute`). Inspect existing tables before making schema changes; apply migrations carefully since they run against the project's database.

## MCPs

- Playwright: screenshots and anything Playwright-related must go in `.playwright-mcp/` (git-ignored).
- Context7: use it for up-to-date framework docs instead of relying on training data.
- Supabase: use it for database inspection, SQL, migrations, logs, and project management — not for schema design decisions (those follow the skills above).


### Reglas de código
- Usar código limpio, nombres, funciones, variables, etc. Todo el código debe estar en inglés.
