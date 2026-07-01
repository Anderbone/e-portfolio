import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RequirementProgressSnapshot } from "../types/index.js";

const { queries, fakePool } = vi.hoisted(() => {
  const queryLog: { text: string; params?: unknown[] }[] = [];
  return {
    queries: queryLog,
    fakePool: {
      async query(text: string, params?: unknown[]) {
        queryLog.push({ text, params });
        if (text.includes("from requirement_sets")) {
          return {
            rows: [
              {
                id: "requirement_set_1",
                tenant_id: "tenant_1",
                programme_version_id: "programme_version_1",
                curriculum_version_id: "curriculum_version_1",
                name: "Annual review",
                applies_to_level: "CT1",
                review_period_type: "annual",
                status: "active",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("from requirement_rules")) {
          return {
            rows: [
              {
                id: "rule_1",
                requirement_set_id: "requirement_set_1",
                rule_key: "case_log_hlo1",
                title: "Case log mapped to HLO1",
                description: null,
                rule_type: "min_count",
                evidence_type: "case_log",
                curriculum_node_id: "hlo1",
                minimum_count: 1,
                severity: "blocking",
                status: "active",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into requirement_progress_snapshots")) {
          return {
            rows: [
              {
                id: params?.[0],
                portfolio_id: params?.[1],
                requirement_set_id: params?.[2],
                review_period_id: params?.[3],
                generated_at: params?.[4],
                progress_jsonb: params?.[5],
                missing_items_jsonb: params?.[6],
                blocking_items_jsonb: params?.[7],
                metadata_jsonb: params?.[8],
              },
            ],
          };
        }
        if (text.includes("from requirement_progress_snapshots")) {
          return {
            rows: [
              {
                id: "snapshot_1",
                portfolio_id: "portfolio_1",
                requirement_set_id: "requirement_set_1",
                review_period_id: "review_period_1",
                generated_at: "2026-07-01T00:00:00.000Z",
                progress_jsonb: {
                  totalRules: 1,
                  metRules: 1,
                  unmetRules: 0,
                  blockingUnmetRules: 0,
                  results: [],
                },
                missing_items_jsonb: [],
                blocking_items_jsonb: [],
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        return { rows: [] };
      },
    },
  };
});

vi.mock("@eportfolio/db", () => ({
  createPool: vi.fn(() => fakePool),
  curriculumFrameworks: {},
  curriculumVersions: {},
}));

describe("requirement progress repository", () => {
  beforeEach(() => {
    queries.length = 0;
  });

  it("persists and hydrates requirement progress snapshots through Postgres adapters", async () => {
    const { createRequirementProgressRepository } = await import("../repo/index.js");
    const repo = createRequirementProgressRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: {
        requirementSets: [],
        requirementRules: [],
        requirementProgressSnapshots: [],
      },
    });
    const snapshot: RequirementProgressSnapshot = {
      id: "snapshot_1",
      portfolioId: "portfolio_1",
      requirementSetId: "requirement_set_1",
      reviewPeriodId: "review_period_1",
      generatedAt: "2026-07-01T00:00:00.000Z",
      progress: {
        totalRules: 1,
        metRules: 1,
        unmetRules: 0,
        blockingUnmetRules: 0,
        results: [],
      },
      missingItems: [],
      blockingItems: [],
      metadata: { source: "test" },
    };

    await expect(
      repo.listRequirementSets({ tenantId: "tenant_1" }),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "requirement_set_1",
        name: "Annual review",
      }),
    ]);
    await expect(repo.listRequirementRules("requirement_set_1")).resolves.toEqual([
      expect.objectContaining({
        ruleKey: "case_log_hlo1",
        severity: "blocking",
      }),
    ]);

    await repo.saveRequirementProgressSnapshot(snapshot);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into requirement_progress_snapshots"),
    );
    expect(insertQuery?.params).toEqual([
      "snapshot_1",
      "portfolio_1",
      "requirement_set_1",
      "review_period_1",
      "2026-07-01T00:00:00.000Z",
      snapshot.progress,
      [],
      [],
      { source: "test" },
    ]);

    await expect(
      repo.listRequirementProgressSnapshots("portfolio_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "snapshot_1",
        portfolioId: "portfolio_1",
        progress: expect.objectContaining({ totalRules: 1 }),
      }),
    ]);
  });
});
