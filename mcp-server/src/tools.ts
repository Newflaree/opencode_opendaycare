import type pg from "pg";
import { connectionInfo } from "./config.js";
import { adminPool, readonlyPool } from "./db.js";
import { formatRows, toOutcome, type QueryOutcome } from "./format.js";

/**
 * Tool registrations — a 1:1 replica of the Supabase MCP toolset subset this
 * project relies on, adapted to our own Postgres instance.
 */

export const APPLY_MIGRATION_DESCRIPTION = `Apply a SQL migration to the OpenDaycare Postgres database (equivalent of Supabase MCP apply_migration).

Runs the whole script inside a single transaction as opendaycare_admin and records it in migrations.schema_migrations. If any statement fails, everything rolls back and nothing is recorded.

IMPORTANT: after applying, mirror the exact SQL locally in db/migrations/<version>_<name>.sql (the version is returned in the response).`;

export const EXECUTE_SQL_DESCRIPTION = `Run a read-only SQL query against the OpenDaycare Postgres database (equivalent of Supabase MCP execute_sql).

The connection uses the opendaycare_readonly role: the server rejects any write/DDL, so this is safe for inspection (select, pg_catalog, information_schema, explain). For schema changes use apply_migration.`;

export const LIST_TABLES_DESCRIPTION =
  "List tables, their columns and foreign keys in the OpenDaycare Postgres database (equivalent of Supabase MCP list_tables).";

export const LIST_MIGRATIONS_DESCRIPTION =
  "List applied migrations from migrations.schema_migrations (equivalent of Supabase MCP list_migrations).";

export const LIST_EXTENSIONS_DESCRIPTION =
  "List installed and available Postgres extensions (equivalent of Supabase MCP list_extensions).";

export const GET_CONNECTION_INFO_DESCRIPTION =
  "Get non-secret connection info for the OpenDaycare Postgres database: host, port, database, role names and the local migration mirror directory (equivalent of Supabase MCP get_project_url + get_api_keys).";

const SNAKE_CASE = /^[a-z0-9_]+$/;

function versionStamp(): string {
  return new Date()
    .toISOString()
    .replace(/[-:TZ.]/g, "")
    .slice(0, 14);
}

/**
 * node-postgres returns a single result for one-statement queries and an
 * array of results for multi-statement simple queries. Normalize both.
 */
function normalizeResults(
  result: pg.QueryResult | pg.QueryResult[],
): pg.QueryResult[] {
  return Array.isArray(result) ? result : [result];
}

export interface MigrationResult {
  version: string;
  name: string;
  statements: number;
  results: QueryOutcome[];
}

export async function applyMigration(
  name: string,
  query: string,
): Promise<MigrationResult> {
  if (!SNAKE_CASE.test(name)) {
    throw new Error(
      "Migration name must be snake_case (lowercase letters, numbers, underscores).",
    );
  }

  const existing = await adminPool.query(
    `select 1 from migrations.schema_migrations where name = $1`,
    [name],
  );
  if (existing.rowCount && existing.rowCount > 0) {
    throw new Error(
      `A migration named "${name}" was already applied. Migration names must be unique.`,
    );
  }

  const client = await adminPool.connect();
  try {
    await client.query("begin");
    const results: pg.QueryResult[] = [];
    try {
      // node-postgres runs multi-statement scripts in one simple query call,
      // which keeps dollar-quoted function bodies intact.
      const outcome = await client.query(query);
      results.push(...normalizeResults(outcome));
      const version = versionStamp();
      await client.query(
        `insert into migrations.schema_migrations (version, name) values ($1, $2)`,
        [version, name],
      );
      await client.query("commit");
      return {
        version,
        name,
        statements: results.length,
        results: results.map(toOutcome),
      };
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  } finally {
    client.release();
  }
}

export async function executeSql(
  query: string,
): Promise<QueryOutcome[]> {
  const result = await readonlyPool.query(query);
  return normalizeResults(result).map(toOutcome);
}

export interface TableSummary {
  schema: string;
  name: string;
  columns: {
    name: string;
    type: string;
    nullable: boolean;
    default: string | null;
  }[];
  foreignKeys: {
    column: string;
    references: string;
  }[];
}

export async function listTables(
  schemas: string[],
): Promise<TableSummary[]> {
  const columns = await readonlyPool.query(
    `
    select table_schema, table_name, column_name, data_type, udt_name,
           is_nullable, column_default
    from information_schema.columns
    where table_schema = any($1)
    order by table_schema, table_name, ordinal_position
    `,
    [schemas],
  );

  const foreignKeys = await readonlyPool.query(
    `
    select tc.table_schema, tc.table_name, kcu.column_name,
           ccu.table_name as foreign_table, ccu.column_name as foreign_column
    from information_schema.table_constraints tc
    join information_schema.key_column_usage kcu
      on tc.constraint_name = kcu.constraint_name
     and tc.constraint_schema = kcu.constraint_schema
    join information_schema.constraint_column_usage ccu
      on tc.constraint_name = ccu.constraint_name
     and tc.constraint_schema = ccu.constraint_schema
    where tc.constraint_type = 'FOREIGN KEY'
      and tc.table_schema = any($1)
    order by tc.table_schema, tc.table_name, kcu.ordinal_position
    `,
    [schemas],
  );

  const tables = new Map<string, TableSummary>();
  for (const row of columns.rows as {
    table_schema: string;
    table_name: string;
    column_name: string;
    data_type: string;
    udt_name: string;
    is_nullable: string;
    column_default: string | null;
  }[]) {
    const key = `${row.table_schema}.${row.table_name}`;
    let table = tables.get(key);
    if (!table) {
      table = { schema: row.table_schema, name: row.table_name, columns: [], foreignKeys: [] };
      tables.set(key, table);
    }
    const type =
      row.data_type === "USER-DEFINED" ? row.udt_name : row.data_type;
    table.columns.push({
      name: row.column_name,
      type,
      nullable: row.is_nullable === "YES",
      default: row.column_default,
    });
  }

  for (const row of foreignKeys.rows as {
    table_schema: string;
    table_name: string;
    column_name: string;
    foreign_table: string;
    foreign_column: string;
  }[]) {
    const table = tables.get(`${row.table_schema}.${row.table_name}`);
    if (table) {
      table.foreignKeys.push({
        column: row.column_name,
        references: `${row.foreign_table}.${row.foreign_column}`,
      });
    }
  }

  return [...tables.values()];
}

export interface MigrationRow {
  version: string;
  name: string;
  applied_at: string;
}

export async function listMigrations(): Promise<MigrationRow[]> {
  const result = await readonlyPool.query(
    `select version::text as version, name, applied_at::text as applied_at
     from migrations.schema_migrations
     order by version`,
  );
  return result.rows as MigrationRow[];
}

export interface ExtensionRow {
  name: string;
  default_version: string | null;
  installed_version: string | null;
}

export async function listExtensions(): Promise<ExtensionRow[]> {
  const result = await readonlyPool.query(
    `select name, default_version, installed_version
     from pg_available_extensions
     order by installed_version is null, name`,
  );
  return result.rows as ExtensionRow[];
}

export async function getConnectionInfo(): Promise<{
  info: ReturnType<typeof connectionInfo>;
  serverVersion: string;
}> {
  const result = await readonlyPool.query(`select version() as version`);
  return {
    info: connectionInfo(),
    serverVersion: (result.rows[0] as { version: string }).version,
  };
}

export { formatRows };
