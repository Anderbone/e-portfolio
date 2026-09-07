import { readdirSync, readFileSync, statSync } from "node:fs";
import { relative, sep, join } from "node:path";
import ts from "typescript";

const grandfatheredIndexes = new Set([
  "package/feature/src/ai-assist/repo/index.ts",
  "package/feature/src/ai-assist/service/index.ts",
  "package/feature/src/ai-assist/types/index.ts",
  "package/feature/src/ai-assist/ui/index.ts",
  "package/feature/src/arcp/repo/index.ts",
  "package/feature/src/arcp/service/index.ts",
  "package/feature/src/arcp/types/index.ts",
  "package/feature/src/arcp/ui/index.ts",
  "package/feature/src/assessment/repo/index.ts",
  "package/feature/src/assessment/service/index.ts",
  "package/feature/src/assessment/types/index.ts",
  "package/feature/src/assessment/ui/index.ts",
  "package/feature/src/compliance/repo/index.ts",
  "package/feature/src/compliance/types/index.ts",
  "package/feature/src/compliance/ui/index.ts",
  "package/feature/src/curriculum/repo/index.ts",
  "package/feature/src/curriculum/service/index.ts",
  "package/feature/src/curriculum/types/index.ts",
  "package/feature/src/curriculum/ui/index.ts",
  "package/feature/src/evidence/repo/index.ts",
  "package/feature/src/evidence/service/index.ts",
  "package/feature/src/evidence/types/index.ts",
  "package/feature/src/evidence/ui/index.ts",
  "package/feature/src/identity/repo/index.ts",
  "package/feature/src/identity/service/index.ts",
  "package/feature/src/identity/types/index.ts",
  "package/feature/src/identity/ui/index.ts",
  "package/feature/src/index.ts",
  "package/feature/src/integration/repo/index.ts",
  "package/feature/src/integration/service/index.ts",
  "package/feature/src/integration/types/index.ts",
  "package/feature/src/integration/ui/index.ts",
  "package/feature/src/msf/repo/index.ts",
  "package/feature/src/msf/service/index.ts",
  "package/feature/src/msf/types/index.ts",
  "package/feature/src/msf/ui/index.ts",
  "package/feature/src/organisation/repo/index.ts",
  "package/feature/src/organisation/service/index.ts",
  "package/feature/src/organisation/types/index.ts",
  "package/feature/src/organisation/ui/index.ts",
  "package/feature/src/platform/repo/index.ts",
  "package/feature/src/platform/service/index.ts",
  "package/feature/src/platform/types/index.ts",
  "package/feature/src/reporting/repo/index.ts",
  "package/feature/src/reporting/service/index.ts",
  "package/feature/src/reporting/types/index.ts",
  "package/feature/src/shared/ai/index.ts",
  "package/feature/src/shared/audit/index.ts",
  "package/feature/src/shared/auth/index.ts",
  "package/feature/src/shared/config/index.ts",
  "package/feature/src/shared/email/index.ts",
  "package/feature/src/shared/errors/index.ts",
  "package/feature/src/shared/events/index.ts",
  "package/feature/src/shared/permissions/index.ts",
  "package/feature/src/shared/storage/index.ts",
  "package/feature/src/supervision/repo/index.ts",
  "package/feature/src/supervision/service/index.ts",
  "package/feature/src/supervision/types/index.ts",
  "package/feature/src/supervision/ui/index.ts",
]);

const root = "package/feature/src";
const indexFiles = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      walk(path);
    } else if (entry === "index.ts") {
      indexFiles.push(path);
    }
  }
}

function isBarrel(path) {
  const source = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );

  return source.statements.every(
    (statement) =>
      ts.isExportDeclaration(statement) || ts.isExportAssignment(statement),
  );
}

walk(root);

const violations = indexFiles
  .map((path) => relative(process.cwd(), path).split(sep).join("/"))
  .filter((path) => !grandfatheredIndexes.has(path) && !isBarrel(path))
  .sort();

if (violations.length > 0) {
  console.error(
    [
      "Feature index.ts files must be barrels. Move behavior to feature-named files first:",
      ...violations.map((path) => `- ${path}`),
    ].join("\n"),
  );
  process.exit(1);
}
