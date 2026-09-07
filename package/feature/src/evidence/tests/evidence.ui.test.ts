import { describe, expect, it } from "vitest";
import type { Activity, CoverageSnapshot, Portfolio } from "../types/index.js";
import { createPortfolioTimelineView } from "../ui/index.js";

const portfolio: Portfolio = {
  id: "portfolio_1",
  tenantId: "tenant_1",
  ownerUserId: "trainee_1",
  programmeId: "programme_1",
  title: "Demo portfolio",
  status: "active",
  visibility: "supervised",
};

const activity: Activity = {
  id: "activity_1",
  tenantId: "tenant_1",
  portfolioId: "portfolio_1",
  creatorUserId: "trainee_1",
  ownerUserId: "trainee_1",
  activityType: "case_log",
  title: "Case log",
  body: {},
  visibility: "reviewer_visible",
  submissionStatus: "submitted",
  redactionStatus: "passed",
  tagIds: [],
  fileIds: [],
  curriculumNodeIds: [],
};

const coverage: CoverageSnapshot = {
  portfolioId: "portfolio_1",
  curriculumVersionId: "curriculum_version_1",
  mappedSubmittedActivities: 1,
  curriculumNodeCounts: {},
};

describe("portfolio timeline view", () => {
  it("shows human review safety checks before AI scans when timestamps tie", () => {
    const view = createPortfolioTimelineView({
      portfolio,
      activities: [activity],
      pdpItems: [],
      coverage,
      safetyChecks: [
        {
          id: "check_1",
          caseLogActivityId: "activity_1",
          checkType: "ai_phi_scan",
          result: "warning",
          findings: {},
          checkedAt: "2026-07-01T12:00:00.000Z",
        },
        {
          id: "check_2",
          caseLogActivityId: "activity_1",
          checkType: "human_review",
          result: "passed",
          findings: {},
          checkedAt: "2026-07-01T12:00:00.000Z",
        },
      ],
    });

    expect(view.activityRows[0]?.latestSafetyCheck).toBe(
      "human_review passed",
    );
  });
});
