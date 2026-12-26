#!/usr/bin/env node
/**
 * Raw JSON-RPC test harness for the opendaycare-postgres MCP server.
 * Speaks newline-delimited JSON-RPC over the child's stdio, exactly like
 * an MCP host (opencode) would.
 *
 * Usage:
 *   node test/client.mjs                       # sanity suite (read-only tools)
 *   node test/client.mjs --apply-baseline FILE # additionally apply a migration from FILE
 */
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const applyBaseline = process.argv[2] === "--apply-baseline";
const baselineFile = process.argv[3];

const child = spawn("node", ["dist/index.js"], {
  cwd: packageRoot,
  stdio: ["pipe", "pipe", "pipe"],
});

let nextId = 1;
const pending = new Map();
let buffer = "";

child.stdout.setEncoding("utf8");
child.stdout.on("data", (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf("\n")) !== -1) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  }
});

child.stderr.setEncoding("utf8");
child.stderr.on("data", (d) => process.stderr.write(`[mcp] ${d}`));
child.on("exit", (code) => {
  if (code !== 0 && code !== null) {
    console.error(`[mcp] server exited with code ${code}`);
  }
});

function send(obj) {
  child.stdin.write(`${JSON.stringify(obj)}\n`);
}

function request(method, params) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`timeout waiting for ${method}`)),
      20_000,
    );
    pending.set(id, (msg) => {
      clearTimeout(timer);
      resolve(msg);
    });
    send({ jsonrpc: "2.0", id, method, params });
  });
}

function notification(method, params) {
  send({ jsonrpc: "2.0", method, params });
}

async function call(name, args, { full = false } = {}) {
  const res = await request("tools/call", { name, arguments: args });
  const out = res.result ?? { error: res.error };
  const isError = out.isError === true || res.error !== undefined;
  const txt =
    out.content?.map((c) => c.text).join("\n") ?? JSON.stringify(out);
  console.log(`\n=== ${name}${isError ? " (ERROR)" : ""} ===`);
  console.log(full ? txt : txt.slice(0, 1500));
  return { isError, text: txt };
}

try {
  const init = await request("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "raw-test-client", version: "0.0.0" },
  });
  if (init.error) throw new Error(`initialize failed: ${JSON.stringify(init.error)}`);
  console.log("SERVER:", JSON.stringify(init.result.serverInfo));
  notification("notifications/initialized", {});

  const tools = await request("tools/list", {});
  if (tools.error) throw new Error(`tools/list failed: ${JSON.stringify(tools.error)}`);
  console.log("TOOLS:", tools.result.tools.map((t) => t.name).join(", "));

  await call("get_connection_info", {});
  await call("list_migrations", {});
  await call("list_tables", {});
  await call("list_extensions", {});
  await call("execute_sql", { query: "select 1 as ok, current_user, current_database()" });
  // Prove the read-only enforcement: this must fail.
  await call("execute_sql", {
    query: "create table public.hack (id int)",
  });

  if (applyBaseline) {
    const sql = await readFile(baselineFile, "utf8");
    const result = await call(
      "apply_migration",
      { name: "create_daycares", query: sql },
      { full: true },
    );
    if (result.isError) process.exitCode = 1;
  }
} catch (error) {
  console.error(`TEST FAILURE: ${error.message}`);
  process.exitCode = 1;
} finally {
  child.kill();
}
