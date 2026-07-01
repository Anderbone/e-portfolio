import {
  phaseFourTableNames,
  phaseEightTableNames,
  phaseFiveTableNames,
  phaseNineTableNames,
  phaseSevenTableNames,
  phaseSixTableNames,
  phaseTenTableNames,
  phaseOneTableNames,
  phaseThreeTableNames,
  phaseTwoTableNames
} from "./schema.js";
import { createSeedSqlStatements, seedFixture } from "./seed-data.js";
import { existsSync, readFileSync } from "node:fs";
import { Pool } from "pg";

console.log(
  `Foundation schema ready: ${
    phaseOneTableNames.length +
    phaseTwoTableNames.length +
    phaseThreeTableNames.length +
    phaseFourTableNames.length +
    phaseFiveTableNames.length +
    phaseSixTableNames.length +
    phaseSevenTableNames.length +
    phaseEightTableNames.length +
    phaseNineTableNames.length +
    phaseTenTableNames.length
  } tables`
);
console.log(`Seed fixture ready: ${seedFixture.portfolio.title}`);

const seedSql = createSeedSqlStatements();
const databaseUrl = process.env.DATABASE_URL ?? readDatabaseUrlFromEnvFile();

if (!databaseUrl) {
  console.log(seedSql.join("\n"));
} else {
  const pool = new Pool({ connectionString: databaseUrl });

  try {
    for (const statement of seedSql) {
      await pool.query(statement);
    }
    console.log(`Seed applied: ${seedSql.length} statements`);
  } finally {
    await pool.end();
  }
}

function readDatabaseUrlFromEnvFile() {
  const envPath = "../../.env";

  if (!existsSync(envPath)) {
    return undefined;
  }

  return readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .find((line) => line.startsWith("DATABASE_URL="))
    ?.slice("DATABASE_URL=".length);
}
