import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";
import { schema } from "./schema.js";

export type Db = NodePgDatabase<typeof schema>;

export function createPool(config: PoolConfig = {}): Pool {
  const connectionString = config.connectionString ?? process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is required to create a database pool.");
  }

  return new Pool({ ...config, connectionString });
}

export function createDb(pool = createPool()): Db {
  return drizzle(pool, { schema });
}
