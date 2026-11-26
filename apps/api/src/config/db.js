import pg from "pg";
import { env } from "./env.js";

const { Pool } = pg;

export const pool = new Pool(
  env.DATABASE_URL
    ? { connectionString: env.DATABASE_URL }
    : {
        host: env.PGHOST,
        port: env.PGPORT,
        database: env.PGDATABASE,
        user: env.PGUSER,
        password: env.PGPASSWORD,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      }
);

pool.on("error", (err) => {
  console.error("Unexpected error on idle PostgreSQL client", err);
});

export async function connectDatabase() {
  try {
    const client = await pool.connect();
    const res = await client.query("SELECT current_database(), current_user;");
    client.release();
    console.log(`✅ PostgreSQL connected [DB: ${res.rows[0].current_database}, User: ${res.rows[0].current_user}]`);
  } catch (error) {
    console.error("❌ PostgreSQL connection failed:", error.message);
    throw error;
  }
}

export async function disconnectDatabase() {
  await pool.end();
  console.log("PostgreSQL pool closed gracefully.");
}

export async function query(text, params) {
  return pool.query(text, params);
}
