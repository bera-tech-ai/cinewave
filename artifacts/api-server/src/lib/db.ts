import pg from "pg";
import { logger } from "./logger.js";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

pool.on("error", (err) => {
  logger.error({ err }, "PostgreSQL pool error");
});

export { pool };

function mapRow(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...row };
  if ("rating" in out) out.rating = parseFloat(String(out.rating)) || 0;
  if ("vote_count" in out) out.vote_count = parseInt(String(out.vote_count)) || 0;
  if ("view_count" in out) out.view_count = parseInt(String(out.view_count)) || 0;
  if ("duration_minutes" in out) out.duration_minutes = parseInt(String(out.duration_minutes)) || 0;
  if ("progress_seconds" in out) out.progress_seconds = parseInt(String(out.progress_seconds)) || 0;
  return out;
}

export async function query<T = Record<string, unknown>>(
  sql: string,
  params?: unknown[]
): Promise<T[]> {
  const result = await pool.query(sql, params);
  return result.rows.map(mapRow) as T[];
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params?: unknown[]
): Promise<T | null> {
  const result = await pool.query(sql, params);
  const row = result.rows[0];
  return row ? (mapRow(row) as T) : null;
}
