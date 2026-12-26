import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import { bootstrapMigrationsTable, closePools } from "./db.js";
import {
  APPLY_MIGRATION_DESCRIPTION,
  EXECUTE_SQL_DESCRIPTION,
  GET_CONNECTION_INFO_DESCRIPTION,
  LIST_EXTENSIONS_DESCRIPTION,
  LIST_MIGRATIONS_DESCRIPTION,
  LIST_TABLES_DESCRIPTION,
  applyMigration,
  executeSql,
  getConnectionInfo,
  listExtensions,
  listMigrations,
  listTables,
} from "./tools.js";

/**
 * OpenDaycare Postgres MCP server.
 *
 * Replicates the Supabase MCP toolset against our own self-hosted Postgres
 * (nwflserver, SSD-backed, reachable over Tailscale). Transport: stdio.
 *
 * Only console.error is allowed on stdout's channel — stdout carries JSON-RPC.
 */

function text(payload: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }] };
}

function createServer(): McpServer {
  const server = new McpServer({
    name: "opendaycare-postgres",
    version: "1.0.0",
  });

  server.registerTool(
    "apply_migration",
    {
      title: "Apply migration",
      description: APPLY_MIGRATION_DESCRIPTION,
      inputSchema: z.object({
        name: z
          .string()
          .describe("Unique snake_case name for the migration, e.g. create_users"),
        query: z
          .string()
          .describe("Full SQL script of the migration (runs in one transaction)"),
      }),
    },
    async ({ name, query }) => {
      const result = await applyMigration(name, query);
      return text({
        ...result,
        reminder: `Mirror this migration locally as db/migrations/${result.version}_${result.name}.sql`,
      });
    },
  );

  server.registerTool(
    "execute_sql",
    {
      title: "Execute read-only SQL",
      description: EXECUTE_SQL_DESCRIPTION,
      inputSchema: z.object({
        query: z.string().describe("Read-only SQL query (select/inspection)"),
      }),
    },
    async ({ query }) => {
      const outcomes = await executeSql(query);
      return text(outcomes.length === 1 ? outcomes[0] : outcomes);
    },
  );

  server.registerTool(
    "list_tables",
    {
      title: "List tables",
      description: LIST_TABLES_DESCRIPTION,
      inputSchema: z.object({
        schemas: z
          .array(z.string())
          .default(["public"])
          .describe("Schemas to inspect (defaults to public)"),
      }),
    },
    async ({ schemas }) => {
      const tables = await listTables(schemas);
      return text({ count: tables.length, tables });
    },
  );

  server.registerTool(
    "list_migrations",
    {
      title: "List migrations",
      description: LIST_MIGRATIONS_DESCRIPTION,
      inputSchema: z.object({}),
    },
    async () => {
      const migrations = await listMigrations();
      return text({ count: migrations.length, migrations });
    },
  );

  server.registerTool(
    "list_extensions",
    {
      title: "List extensions",
      description: LIST_EXTENSIONS_DESCRIPTION,
      inputSchema: z.object({}),
    },
    async () => {
      const extensions = await listExtensions();
      return text({
        installed: extensions.filter((e) => e.installed_version !== null),
        available: extensions.filter((e) => e.installed_version === null),
      });
    },
  );

  server.registerTool(
    "get_connection_info",
    {
      title: "Get connection info",
      description: GET_CONNECTION_INFO_DESCRIPTION,
      inputSchema: z.object({}),
    },
    async () => {
      const info = await getConnectionInfo();
      return text(info);
    },
  );

  return server;
}

async function main(): Promise<void> {
  await bootstrapMigrationsTable();
  console.error("opendaycare-postgres MCP: migrations table ready");
}

process.on("SIGINT", () => {
  void closePools().finally(() => process.exit(0));
});
process.on("SIGTERM", () => {
  void closePools().finally(() => process.exit(0));
});

void main().then(() => serveStdio(createServer));
