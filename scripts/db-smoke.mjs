#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const root = process.cwd();
const drizzleDir = join(root, "package/db/drizzle");
const journalPath = join(drizzleDir, "meta/_journal.json");
const seedPortfolioId = "10000000-0000-0000-0000-000000000005";
const seedActivityId = "10000000-0000-0000-0000-000000000006";

if (!existsSync(journalPath)) {
  throw new Error("Missing Drizzle migration journal.");
}

const migrations = readdirSync(drizzleDir).filter((file) => file.endsWith(".sql")).sort();
const journal = JSON.parse(readFileSync(journalPath, "utf8"));

if (migrations.length === 0) {
  throw new Error("No Drizzle migrations generated.");
}

if (journal.entries.length !== migrations.length) {
  throw new Error(`Migration journal has ${journal.entries.length} entries for ${migrations.length} files.`);
}

console.log(`DB smoke: ${migrations.length} generated migrations match the journal.`);

if (process.env.DB_LIVE_SMOKE === "1") {
  const databaseUrl = process.env.DATABASE_URL ?? readDatabaseUrlFromEnvFile();

  if (!databaseUrl) {
    throw new Error("DB_LIVE_SMOKE=1 requires DATABASE_URL.");
  }

  const dbRequire = createRequire(join(root, "package/db/package.json"));
  const pg = dbRequire("pg");
  const pool = new pg.Pool({ connectionString: databaseUrl });

  try {
    const result = await pool.query("select to_regclass('public.portfolios') as portfolios_table");
    if (result.rows[0]?.portfolios_table !== "portfolios") {
      throw new Error("Live DB smoke could not find public.portfolios. Run db:migrate first.");
    }

    const seeded = await pool.query(
      `
        select p.title as portfolio_title, a.title as activity_title,
               cl.specialty as case_log_specialty,
               cl.deidentified_confirmed as case_log_deidentified_confirmed
        from portfolios p
        join activities a on a.portfolio_id = p.id
        left join case_logs cl on cl.activity_id = a.id
        where p.id = $1 and a.id = $2
      `,
      [seedPortfolioId, seedActivityId]
    );

    if (seeded.rows.length === 0) {
      throw new Error("Live DB smoke could not read the seeded portfolio activity. Run db:seed first.");
    }
    if (
      seeded.rows[0].case_log_specialty !== "General adult psychiatry" ||
      seeded.rows[0].case_log_deidentified_confirmed !== true
    ) {
      throw new Error("Live DB smoke could not read the seeded structured case-log row. Run db:seed first.");
    }

    console.log(`DB live smoke: seeded portfolio read back (${seeded.rows[0].portfolio_title}).`);
  } finally {
    await pool.end();
  }
}

function readDatabaseUrlFromEnvFile() {
  const envPath = join(root, ".env");

  if (!existsSync(envPath)) {
    return undefined;
  }

  return readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .find((line) => line.startsWith("DATABASE_URL="))
    ?.slice("DATABASE_URL=".length);
}
