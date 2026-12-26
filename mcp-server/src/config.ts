import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Configuration loader.
 *
 * Reads OPENDAYCARE_* variables from the environment, falling back to a
 * git-ignored `.env` file next to this package (mcp-server/.env). Real
 * environment variables always win over the file.
 */

// dist/config.js -> package root is one level up (mcp-server/).
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function parseEnvFile(path: string): Map<string, string> {
  const vars = new Map<string, string>();
  if (!existsSync(path)) return vars;
  const lines = readFileSync(path, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.length === 0 || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    vars.set(key, value);
  }
  return vars;
}

const fileVars = parseEnvFile(join(packageRoot, ".env"));

function get(name: string): string | undefined {
  const fromProcess = process.env[name];
  if (fromProcess !== undefined && fromProcess !== "") return fromProcess;
  return fileVars.get(name);
}

function requireUrl(name: string): string {
  const value = get(name);
  if (!value) {
    throw new Error(
      `Missing required configuration ${name}. Set it as an environment variable or in mcp-server/.env.`,
    );
  }
  return value;
}

export const config = {
  adminUrl: requireUrl("OPENDAYCARE_ADMIN_URL"),
  readonlyUrl: requireUrl("OPENDAYCARE_READONLY_URL"),
};

/** Non-secret connection info for the get_connection_info tool. */
export function connectionInfo() {
  const url = new URL(config.adminUrl);
  return {
    host: url.hostname,
    port: url.port || "5432",
    database: url.pathname.replace(/^\//, ""),
    roles: {
      migrations: "opendaycare_admin",
      app: "opendaycare_app",
      inspection: "opendaycare_readonly",
    },
    migrationsTable: "migrations.schema_migrations",
    localMirrorDirectory: "db/migrations",
  };
}
