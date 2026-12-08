import { Pool } from "pg";

declare global {
  var __dbPool: Pool | undefined;
}

export function getDbPool(): Pool {
  if (!globalThis.__dbPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set");
    }

    globalThis.__dbPool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
    });
  }

  return globalThis.__dbPool;
}

