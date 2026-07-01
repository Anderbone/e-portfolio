import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Activity } from "../../evidence/types/index.js";
import type {
  MsfCycle,
  MsfRaterNomination,
  MsfReleaseEvent,
  MsfReport,
  MsfResponse,
} from "../types/index.js";

const { queries, fakePool } = vi.hoisted(() => {
  const queryLog: { text: string; params?: unknown[] }[] = [];
  return {
    queries: queryLog,
    fakePool: {
      async query(text: string, params?: unknown[]) {
        queryLog.push({ text, params });
        return { rows: [] };
      },
    },
  };
});

vi.mock("@eportfolio/db", () => ({
  createPool: vi.fn(() => fakePool),
}));

describe("MSF repository cycle detail fields", () => {
  beforeEach(() => {
    queries.length = 0;
  });

  it("persists open cycle placement, review period, opener, opened time, and target count", async () => {
    const { createMsfRepo } = await import("../repo/index.js");
    const openedAt = new Date("2026-09-01T09:00:00.000Z");
    const cycle: MsfCycle = {
      id: "msf_cycle_1",
      portfolioId: "portfolio_1",
      traineeUserId: "trainee_1",
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
      msfType: "360_feedback",
      formTemplateVersionId: "form_template_version_1",
      openedByUserId: "supervisor_1",
      openedAt,
      targetResponseCount: 4,
      minimumResponseCount: 2,
      status: "collecting",
    };
    const nomination: MsfRaterNomination = {
      id: "nomination_1",
      msfCycleId: cycle.id,
      nominatedByUserId: "supervisor_1",
      raterUserId: "rater_1",
      raterEmail: "peer@example.com",
      raterName: "Dr Peer",
      raterRoleLabel: "Peer reviewer",
      raterGroup: "peer",
      tokenHash: "hash_1",
      invitedAt: openedAt,
      status: "invited",
    };
    const repo = createMsfRepo({
      databaseUrl: "postgres://example/eportfolio",
      reports: [] satisfies MsfReport[],
      activities: [] satisfies Activity[],
      cycles: [],
      nominations: [],
    });

    await repo.saveOpenCycle({ cycle, nominations: [nomination] });
    const cycleInsert = queries.find((query) =>
      query.text.includes("insert into msf_cycles"),
    );

    expect(cycleInsert?.params).toEqual([
      "msf_cycle_1",
      "portfolio_1",
      "placement_1",
      "review_period_1",
      "360_feedback",
      "form_template_version_1",
      "supervisor_1",
      openedAt,
      4,
      2,
      "collecting",
    ]);
    const nominationInsert = queries.find((query) =>
      query.text.includes("insert into msf_rater_nominations"),
    );
    expect(nominationInsert?.params).toEqual([
      "nomination_1",
      "msf_cycle_1",
      "supervisor_1",
      "rater_1",
      "peer@example.com",
      "Dr Peer",
      "Peer reviewer",
      "peer",
      "hash_1",
      openedAt,
      "invited",
      { expiresAt: undefined, raterPhone: undefined },
    ]);
  });

  it("persists MSF response detail fields through Postgres adapters", async () => {
    const { createMsfRepo } = await import("../repo/index.js");
    const submittedAt = new Date("2026-09-02T10:00:00.000Z");
    const cycle: MsfCycle = {
      id: "msf_cycle_1",
      portfolioId: "portfolio_1",
      traineeUserId: "trainee_1",
      msfType: "360_feedback",
      openedByUserId: "supervisor_1",
      openedAt: new Date("2026-09-01T09:00:00.000Z"),
      targetResponseCount: 4,
      minimumResponseCount: 2,
      status: "collecting",
    };
    const nomination: MsfRaterNomination = {
      id: "nomination_1",
      msfCycleId: cycle.id,
      nominatedByUserId: "supervisor_1",
      raterEmail: "peer@example.com",
      raterGroup: "peer",
      tokenHash: "hash_1",
      status: "invited",
    };
    const response: MsfResponse = {
      id: "response_1",
      msfCycleId: cycle.id,
      raterNominationId: nomination.id,
      formSubmissionId: "form_submission_1",
      isSelfAssessment: false,
      anonymityGroupKey: "peer",
      submittedAt,
      includedInReport: true,
    };
    const repo = createMsfRepo({
      databaseUrl: "postgres://example/eportfolio",
      reports: [] satisfies MsfReport[],
      activities: [] satisfies Activity[],
      cycles: [],
      nominations: [nomination],
      responses: [],
      responseFormSubmissionIds: [],
    });

    await repo.saveResponse({
      tenantId: "tenant_1",
      cycle,
      nomination,
      response,
      answerMetadata: { rating: 4 },
    });
    const responseInsert = queries.find((query) =>
      query.text.includes("insert into msf_responses"),
    );

    expect(responseInsert?.params).toEqual([
      "response_1",
      "msf_cycle_1",
      "nomination_1",
      "form_submission_1",
      false,
      "peer",
      submittedAt,
      true,
    ]);
  });

  it("persists released report detail fields through Postgres adapters", async () => {
    const { createMsfRepo } = await import("../repo/index.js");
    const openedAt = new Date("2026-09-01T09:00:00.000Z");
    const generatedAt = new Date("2026-09-03T09:00:00.000Z");
    const releasedAt = new Date("2026-09-04T09:00:00.000Z");
    const cycle: MsfCycle = {
      id: "msf_cycle_1",
      portfolioId: "portfolio_1",
      traineeUserId: "trainee_1",
      msfType: "360_feedback",
      openedByUserId: "supervisor_1",
      openedAt,
      targetResponseCount: 4,
      minimumResponseCount: 2,
      status: "collecting",
    };
    const report: MsfReport = {
      id: "msf_report_1",
      msfCycleId: cycle.id,
      msfType: "360_feedback",
      generatedAt,
      responseCount: 2,
      report: { responseCount: 2, anonymityGroups: ["peer"] },
      narrativeSummary: "2 anonymous responses included.",
      releaseStatus: "released_to_trainee",
      releasedByUserId: "supervisor_1",
      releasedAt,
    };
    const releaseEvents: MsfReleaseEvent[] = [
      {
        id: "release_event_generated_1",
        msfReportId: report.id,
        eventType: "generated",
        actorUserId: "supervisor_1",
        eventAt: generatedAt,
        metadata: { responseCount: 2 },
      },
      {
        id: "release_event_released_1",
        msfReportId: report.id,
        eventType: "released",
        actorUserId: "supervisor_1",
        eventAt: releasedAt,
        reason: "Threshold met",
        metadata: { responseCount: 2 },
      },
    ];
    const repo = createMsfRepo({
      databaseUrl: "postgres://example/eportfolio",
      reports: [] satisfies MsfReport[],
      releaseEvents: [],
      activities: [] satisfies Activity[],
      cycles: [],
      nominations: [],
      responses: [],
      responseFormSubmissionIds: [],
    });

    await repo.saveReleasedReport({
      tenantId: "tenant_1",
      cycle,
      nominations: [],
      responses: [],
      responseFormSubmissionIds: [],
      report,
      releaseEvents,
    });
    const reportInsert = queries.find((query) =>
      query.text.includes("insert into msf_reports"),
    );

    expect(reportInsert?.params).toEqual([
      "msf_report_1",
      "msf_cycle_1",
      null,
      2,
      { responseCount: 2, anonymityGroups: ["peer"] },
      "2 anonymous responses included.",
      "released_to_trainee",
      "supervisor_1",
      releasedAt,
    ]);
    const eventInserts = queries.filter((query) =>
      query.text.includes("insert into msf_release_events"),
    );
    expect(eventInserts.map((query) => query.params)).toEqual([
      [
        "release_event_generated_1",
        "msf_report_1",
        "generated",
        "supervisor_1",
        generatedAt,
        null,
        { responseCount: 2 },
      ],
      [
        "release_event_released_1",
        "msf_report_1",
        "released",
        "supervisor_1",
        releasedAt,
        "Threshold met",
        { responseCount: 2 },
      ],
    ]);
  });
});
