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
- **Database-related specs must live in `specs/database/`**, not directly in `specs/`. Any spec that touches the database (tables, columns, RLS, roles, migrations, seeds, auth backed by the DB) goes in that subdirectory; UI/feature specs stay in `specs/`. Numbering is shared across both locations (no duplicate numbers).
- `/verify-spec` (`.opencode/commands/verify-spec.md`) verifies a spec's acceptance criteria: it takes the spec as number (`01`), slug (`home-feed`) or path, and with no argument it lists specs and asks. It runs in the current session via the `spec-verifier` agent (`.opencode/agents/spec-verifier.md`).
- The `spec-verifier` agent classifies each criterion (static/code/visual/behavior) and verifies it with real evidence: `npm run lint` + `npm run build`, code inspection checked against current Next.js docs (Context7 + `node_modules/next/dist/docs/`), and Playwright against `references/pantallas/*.dc.html` (screenshots go in `.playwright-mcp/`). It fixes minor failures in code (English) and marks the spec's checkboxes; structural failures stay unchecked and are reported instead of improvised. With every criterion passing it sets the spec status to "Implemented". It does not commit or push.
- Workflow per spec: `/spec` → approve → `/spec-impl` (branch) → `/verify-spec` → user decides merge/versioning.
- Reply in the same language as the user's prompt; specs and mockups are Spanish.

## Server & database (self-hosted — replaces Supabase)

### Server access (`nwflserver`)

- SSH alias: `ssh server125` (key-based auth). Debian 13, Tailscale IP `100.65.199.126`.
- Docker works without sudo (`docker` group). `sudo` needs a password — never attempt interactive sudo; if something requires root, tell the user instead.
- Disks: OS on NVMe; the **Samsung SSD 870 EVO 1TB is mounted at `/mnt/data`** and holds all persistent service data.
- The server is a **shared homelab**: it runs `gitea` (+ `gitea-runner`), `portainer`, `open-webui`, `demo-web-*` / `demo-api-*`, and a shared `postgres` container. Only two things are ours: the **`cloudbeaver` container** and the **`opendaycare` database**. Never modify, restart, or delete anything else.

### Postgres instance

- Single shared container `postgres` (postgres:16-alpine), port `5432`, data bind-mounted at `/mnt/data/postgres/main`. It also hosts `demo_dev`, `demo_prod`, and `pruebas` databases — **never touch those**.
- Remote auth is `scram-sha-256` (pg_hba). Note: port 5432 is published on `0.0.0.0` (pre-existing server config — reachable from the LAN). That's a pending hardening decision for the user; do not change it unilaterally.
- Our database: `opendaycare`, with least-privilege roles:
  - `opendaycare_admin` — migrations/DDL (used by the MCP and the CloudBeaver admin connection). Connection limit 10.
  - `opendaycare_app` — future Next.js runtime, DML only (grants come from `alter default privileges`, so migration-created tables are automatically readable/writable by it). Connection limit 20.
  - `opendaycare_readonly` — MCP inspection, read-only **enforced by the server**. Connection limit 10.
- Emergency superuser access (break-glass only, e.g. verifying something the MCP cannot see): `ssh server125 'docker exec postgres psql -U camilo -d opendaycare'`. The migration policy below still applies — never use it for persistent changes.

### Credentials & secrets

- Generated on the server (never through chats/tool outputs). Three synchronized copies: `mcp-server/.env`, root `.env` (both git-ignored), and `~/opendaycare-db.env` on the server (chmod 600).
- Never commit secrets, paste them in conversations, or print them in tool output. To rotate: `alter role ... password` on the server, then update the three copies.

### opendaycare-postgres MCP

- Source: `mcp-server/` (TypeScript, `@modelcontextprotocol/server` + `pg`). Registered as `postgres` in `opencode.json`; tools are under `tools["postgres"]` in Code Mode `execute`.
- Toolset (replicates the Supabase MCP subset this project uses):
  - `apply_migration` — transactional DDL as `opendaycare_admin`; version = UTC `YYYYMMDDHHMMSS`, unique `snake_case` names, recorded in `migrations.schema_migrations` (bootstrapped automatically on server startup).
  - `execute_sql` — read-only queries (server-enforced): `select`, `pg_catalog`, `information_schema`, `explain`, etc.
  - `list_tables`, `list_migrations`, `list_extensions`, `get_connection_info` (non-secret info).
- Rebuild after code changes: `cd mcp-server && npm install && npm run build`. End-to-end test harness: `node test/client.mjs` (raw JSON-RPC over stdio; `--apply-baseline FILE` applies a migration from a file).
- Read the tool descriptions before use — they encode the policy reminders.

### CloudBeaver (web UI for humans)

- `http://100.65.199.126:8978` — **Tailscale only** (bound to the Tailscale IP; the LAN cannot reach it). Container `cloudbeaver`, workspace persisted at `/mnt/data/cloudbeaver/workspace`.
- UI login: `cbadmin` (local auth, anonymous access disabled). The password is not in the repo — the user keeps it in a password manager; losing it requires manual recovery inside the container.
- Preconfigured connections in the `opendaycare` folder (credentials encrypted by CloudBeaver after first use): `readonly` (read-only by the UI **and** the server) and `admin` (full access; as table owner it bypasses RLS).
- Purpose: inspection and data fixes for the user. Structural changes must still go through MCP migrations to keep `db/migrations` in sync.

### Schema & migrations

- Load the `supabase-postgres-best-practices` skill BEFORE creating or altering tables/columns, writing SQL, or changing anything that lives in Postgres. (The `supabase` skill is still installed, but its platform-specific parts — hosted Auth, Data API, Edge Functions — no longer apply.)
- Schema reference: the target schema is documented in the `07-DB-Schema` project reference (`opendaycare-database-schema.md`). It is design-only; tables arrive one by one via specs. Supabase-era notes are adapted: `auth.users` becomes app-owned auth (future spec — doesn't exist yet), and `updated_at` maintenance uses the shared `public.set_updated_at()` trigger function instead of the `moddatetime` extension — attach it to every new table with `updated_at`.
- Implemented so far: `public.daycares` (baseline migration `20261226220609_create_daycares`, seed "Guardería Sala Soles"). RLS is enabled with **no policies**: app/readonly roles see no rows by design until the auth spec defines policies; the table owner (admin) bypasses RLS.
- **Migration policy — ALWAYS use migrations for ANY database change.** Every database manipulation (schema changes, DDL, seeds, data fixes) goes through `tools["postgres"].apply_migration`. Never make persistent changes with loose SQL — `execute_sql` and emergency psql are for inspection/verification only.
- After applying a migration, mirror it locally in `db/migrations/<version>_<name>.sql` with the exact version returned by the tool, verbatim SQL. The remote history and the local files must stay in sync; specs document the contractual SQL. Cleanup (e.g. dropping a temporary table) is also a migration.

### Known gaps (do not assume these exist)

- **No automated backups yet** (no pg_dump cron). Flag it to the user before anything data-critical lands.
- **No app auth yet** — the auth spec is pending; don't wire login flows to any database auth.
- Postgres LAN exposure (see Postgres instance above) — pending user decision.

## MCPs

- Playwright: screenshots and anything Playwright-related must go in `.playwright-mcp/` (git-ignored).
- Context7: use it for up-to-date framework docs instead of relying on training data.
- postgres (opendaycare-postgres, local package in `mcp-server/`): use it for database inspection, read-only SQL, and migrations — not for schema design decisions (those follow the skills above).


### Reglas de código
- Usar código limpio, nombres, funciones, variables, etc. Todo el código debe estar en inglés.
