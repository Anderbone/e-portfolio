import { describe, expect, it } from "vitest";
import { createSeedSqlStatements, seedFixture } from "./seed-data.js";

describe("seed fixture", () => {
  it("covers the cross-role portfolio workflow", () => {
    expect(seedFixture.users.map((user) => user.role)).toEqual(
      expect.arrayContaining([
        "trainee",
        "educational_supervisor",
        "arcp_reviewer",
        "programme_admin",
        "integration_service_account"
      ])
    );
    expect(seedFixture.workflow).toEqual(
      expect.arrayContaining([
        "trainee creates mapped case log",
        "hospital imports de-identified case with provenance"
      ])
    );
  });

  it("provides idempotent SQL seed statements", () => {
    const seedSql = createSeedSqlStatements().join("\n");

    expect(seedSql).toContain("on conflict do nothing");
    expect(seedSql).toContain("insert into portfolios");
    expect(seedSql).toContain("insert into activities");
    expect(seedSql).toContain("insert into assessment_types");
    expect(seedSql).toContain(seedFixture.assessment.assessmentTypeId);
    expect(seedSql).toContain(seedFixture.supervision.formTemplateVersionId);
    expect(seedSql).toContain(seedFixture.msf.formTemplateVersionId);
    expect(seedSql).toContain(seedFixture.arcp.formTemplateVersionId);
    expect(seedSql).toContain(seedFixture.ai.promptTemplateId);
    expect(seedSql).toContain(seedFixture.mcp.toolDefinitionId);
    expect(seedSql).toContain(seedFixture.integration.connectionId);
    expect(seedSql).toContain(seedFixture.initialActivity.id);
    for (const user of seedFixture.users) {
      expect(seedSql).toContain(user.id);
    }
  });

  it("seeds each visible demo feature surface", () => {
    const seedSql = createSeedSqlStatements().join("\n");

    for (const tableName of seedFixture.seedCoverageTables) {
      expect(seedSql).toContain(`insert into ${tableName}`);
    }
  });
});
