export type Db = typeof import("./schema.js").schema;

export function createDb(): Db {
  throw new Error("Database client is not configured yet.");
}
