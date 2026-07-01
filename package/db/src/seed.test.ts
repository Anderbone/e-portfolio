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
    expect(createSeedSqlStatements().join("\n")).toContain("on conflict do nothing");
    expect(createSeedSqlStatements().join("\n")).toContain("insert into portfolios");
    expect(createSeedSqlStatements().join("\n")).toContain("insert into activities");
    expect(createSeedSqlStatements().join("\n")).toContain("insert into assessment_types");
    expect(createSeedSqlStatements().join("\n")).toContain(seedFixture.assessment.assessmentTypeId);
    expect(createSeedSqlStatements().join("\n")).toContain(seedFixture.supervision.formTemplateVersionId);
    expect(createSeedSqlStatements().join("\n")).toContain(seedFixture.msf.formTemplateVersionId);
    expect(createSeedSqlStatements().join("\n")).toContain(seedFixture.arcp.formTemplateVersionId);
    expect(createSeedSqlStatements().join("\n")).toContain(seedFixture.ai.promptTemplateId);
    expect(createSeedSqlStatements().join("\n")).toContain(seedFixture.mcp.toolDefinitionId);
    expect(createSeedSqlStatements().join("\n")).toContain(seedFixture.integration.connectionId);
    expect(createSeedSqlStatements().join("\n")).toContain(seedFixture.initialActivity.id);
    for (const user of seedFixture.users) {
      expect(createSeedSqlStatements().join("\n")).toContain(user.id);
    }
  });
});
