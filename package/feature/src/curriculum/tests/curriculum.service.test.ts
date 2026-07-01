import { describe, expect, it } from "vitest";
import {
  assertEditableVersion,
  createRequirementProgressSnapshot,
  evaluateRequirementRule,
  publishVersion
} from "../service/index.js";
import type { RequirementRule, VersionedRecord } from "../types/index.js";

describe("curriculum version rules", () => {
  it("allows draft versions to be published", () => {
    const draft: VersionedRecord = { id: "version_1", publicationStatus: "draft" };

    expect(publishVersion(draft, "admin_1").publicationStatus).toBe("published");
  });

  it("rejects edits to published versions", () => {
    expect(() =>
      assertEditableVersion({ id: "version_1", publicationStatus: "published" })
    ).toThrow("Published or retired versions are immutable.");
  });

  it("creates requirement progress snapshots from submitted evidence", () => {
    const requirementSet = {
      id: "requirement_set_1",
      tenantId: "tenant_1",
      programmeVersionId: "programme_version_1",
      curriculumVersionId: "curriculum_version_1",
      name: "Annual review",
      appliesToLevel: "CT1",
      reviewPeriodType: "annual",
      status: "active" as const,
      metadata: {},
    };
    const rules: RequirementRule[] = [
      {
        requirementSetId: requirementSet.id,
        ruleKey: "case_log_hlo1",
        title: "Case log mapped to HLO1",
        ruleType: "min_count",
        evidenceType: "case_log",
        curriculumNodeId: "hlo1",
        minimumCount: 1,
        severity: "blocking",
      },
      {
        requirementSetId: requirementSet.id,
        ruleKey: "wpba",
        title: "Submitted WPBA",
        ruleType: "min_count",
        evidenceType: "wpba",
        minimumCount: 1,
        severity: "blocking",
      },
    ];

    expect(
      createRequirementProgressSnapshot({
        portfolioId: "portfolio_1",
        requirementSet,
        rules,
        evidence: [{ evidenceType: "case_log", curriculumNodeIds: ["hlo1"] }],
        generatedAt: "2026-07-01T00:00:00.000Z",
        metadata: { source: "test" },
      }),
    ).toMatchObject({
      portfolioId: "portfolio_1",
      requirementSetId: requirementSet.id,
      generatedAt: "2026-07-01T00:00:00.000Z",
      progress: {
        totalRules: 2,
        metRules: 1,
        unmetRules: 1,
        blockingUnmetRules: 1,
      },
      missingItems: [
        {
          ruleKey: "wpba",
          title: "Submitted WPBA",
          severity: "blocking",
          count: 0,
          required: 1,
        },
      ],
      blockingItems: [
        {
          ruleKey: "wpba",
          title: "Submitted WPBA",
          severity: "blocking",
          count: 0,
          required: 1,
        },
      ],
      metadata: { source: "test" },
    });
  });
});

describe("requirement rules", () => {
  it("evaluates a minimum-count rule against portfolio evidence", () => {
    const rule: RequirementRule = {
      ruleKey: "two_case_logs_hlo1",
      title: "Two case logs mapped to HLO1",
      ruleType: "min_count",
      evidenceType: "case_log",
      curriculumNodeId: "hlo1",
      minimumCount: 2,
      severity: "blocking"
    };

    expect(
      evaluateRequirementRule(rule, [
        { evidenceType: "case_log", curriculumNodeIds: ["hlo1"] },
        { evidenceType: "case_log", curriculumNodeIds: ["hlo1", "gpc2"] },
        { evidenceType: "reflection", curriculumNodeIds: ["hlo1"] }
      ])
    ).toEqual({
      ruleKey: "two_case_logs_hlo1",
      title: "Two case logs mapped to HLO1",
      met: true,
      count: 2,
      required: 2,
      severity: "blocking"
    });
  });
});
