import type pg from "pg";

/** Max rows returned inline by inspection tools. */
export const MAX_ROWS = 100;

export interface QueryOutcome {
  command: string;
  rowCount: number | null;
  rows: Record<string, unknown>[];
  truncated: boolean;
  fields?: string[];
}

/** Collapses a pg result into a compact, transport-safe outcome. */
export function toOutcome(result: pg.QueryResult): QueryOutcome {
  const truncated = result.rows.length > MAX_ROWS;
  return {
    command: result.command,
    rowCount: result.rowCount ?? null,
    rows: truncated ? result.rows.slice(0, MAX_ROWS) : result.rows,
    truncated,
    fields: result.fields.map((f) => f.name),
  };
}

export function formatRows(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "(no rows)";
  return rows
    .map((row) => {
      const cells = Object.entries(row).map(([key, value]) => {
        const rendered =
          value === null || value === undefined
            ? "NULL"
            : typeof value === "object"
              ? JSON.stringify(value)
              : String(value);
        return `${key}=${rendered}`;
      });
      return cells.join(" | ");
    })
    .join("\n");
}
