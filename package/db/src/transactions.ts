import type { PgTransaction } from "drizzle-orm/pg-core";
import type { Db } from "./client.js";

type Tx = PgTransaction<any, any, any>;

export async function inTransaction<T>(db: Db, work: (tx: Tx) => Promise<T>): Promise<T> {
  return db.transaction(work);
}
