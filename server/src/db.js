import pg from "pg";
import { config } from "./config.js";

const { Pool } = pg;

export const pool = config.databaseUrl
  ? new Pool({
      connectionString: config.databaseUrl,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ...(config.nodeEnv === "production" ? { ssl: { rejectUnauthorized: true } } : {}),
    })
  : null;

pool?.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});

export async function initializeDatabase() {
  if (!pool) {
    console.warn("DATABASE_URL is not configured; feedback storage is disabled.");
    return false;
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS community_feedback (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      message VARCHAR(1000) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  return true;
}
