import pg from "pg";
import { config } from "./config.js";

/**
 * Database access layer.
 *
 * Two pools with least privilege, mirroring the Supabase MCP design:
 *  - admin pool (opendaycare_admin): DDL, migrations. Only apply_migration uses it.
 *  - readonly pool (opendaycare_readonly): all inspection tools. The server
 *    itself enforces read-only for this role, so execute_sql cannot mutate data.
 */

export const adminPool = new pg.Pool({
  connectionString: config.adminUrl,
  max: 3,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

export const readonlyPool = new pg.Pool({
  connectionString: config.readonlyUrl,
  max: 3,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

/**
 * Ensures the migrations bookkeeping table exists (equivalent of
 * supabase_migrations.schema_migrations on the Supabase platform).
 * Idempotent; runs at server startup.
 */
export async function bootstrapMigrationsTable(): Promise<void> {
  await adminPool.query(`
    create schema if not exists migrations authorization opendaycare_admin
  `);
  await adminPool.query(`
    create table if not exists migrations.schema_migrations (
      version bigint primary key,
      name text not null,
      applied_at timestamptz not null default now()
    )
  `);
  await adminPool.query(
    `grant usage on schema migrations to opendaycare_readonly`,
  );
  await adminPool.query(
    `grant select on migrations.schema_migrations to opendaycare_readonly`,
  );
}

export async function closePools(): Promise<void> {
  await Promise.all([adminPool.end(), readonlyPool.end()]);
}
