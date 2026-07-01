import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Activity } from "../../evidence/types/index.js";
import type {
  ArcpAccessWindow,
  ArcpAcknowledgement,
  ArcpActionItem,
  ArcpAppeal,
  ArcpEvent,
  ArcpEvidencePackage,
  ArcpOutcome,
  ArcpPanel,
  ArcpPanelMember,
  ArcpPreparationCheck,
  ArcpReleaseEvent,
  ArcpReviewerAssignment,
  ArcpReviewerNote,
  ArcpSignoff,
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

describe("ARCP repository event detail fields", () => {
  beforeEach(() => {
    queries.length = 0;
  });

  it("persists scheduled event detail fields through Postgres adapters", async () => {
    const { createArcpRepo } = await import("../repo/index.js");
    const reviewDate = new Date("2026-10-01T09:00:00.000Z");
    const reviewPeriodStart = new Date("2025-10-01T00:00:00.000Z");
    const reviewPeriodEnd = new Date("2026-09-30T23:59:59.000Z");
    const scheduledAt = new Date("2026-07-01T10:00:00.000Z");
    const event: ArcpEvent = {
      id: "arcp_event_1",
      tenantId: "tenant_1",
      portfolio: {
        id: "portfolio_1",
        tenantId: "tenant_1",
        ownerUserId: "trainee_1",
        programmeId: "programme_1",
        title: "Training portfolio",
        status: "active",
        visibility: "private",
      },
      programmeId: "programme_1",
      organisationId: "organisation_1",
      reviewPeriodId: "review_period_1",
      arcpType: "annual",
      reviewDate,
      reviewPeriodStart,
      reviewPeriodEnd,
      status: "scheduled",
      scheduledByUserId: "admin_1",
      scheduledAt,
    };
    const repo = createArcpRepo({
      databaseUrl: "postgres://example/eportfolio",
      events: [],
      packages: [] satisfies ArcpEvidencePackage[],
      outcomes: [] satisfies ArcpOutcome[],
      reviewerNotes: [] satisfies ArcpReviewerNote[],
      appeals: [] satisfies ArcpAppeal[],
      actionItems: [] satisfies ArcpActionItem[],
      reviewerAssignments: [] satisfies ArcpReviewerAssignment[],
      accessWindows: [] satisfies ArcpAccessWindow[],
      preparationChecks: [] satisfies ArcpPreparationCheck[],
      activities: [] satisfies Activity[],
    });

    await repo.saveEvent(event);
    const eventInsert = queries.find((query) =>
      query.text.includes("insert into arcp_events"),
    );

    expect(eventInsert?.params).toEqual([
      "arcp_event_1",
      "tenant_1",
      "portfolio_1",
      "programme_1",
      "organisation_1",
      "review_period_1",
      "annual",
      "2026-10-01",
      "2025-10-01",
      "2026-09-30",
      "scheduled",
      "admin_1",
      scheduledAt,
    ]);
  });

  it("persists panel and panel member fields through Postgres adapters", async () => {
    const { createArcpRepo } = await import("../repo/index.js");
    const panelDate = new Date("2026-10-01T09:00:00.000Z");
    const assignedAt = new Date("2026-09-01T09:00:00.000Z");
    const panel: ArcpPanel = {
      id: "arcp_panel_1",
      tenantId: "tenant_1",
      organisationId: "organisation_1",
      programmeId: "programme_1",
      panelDate,
      name: "Autumn ARCP panel",
      chairUserId: "chair_1",
      status: "planned",
    };
    const member: ArcpPanelMember = {
      id: "arcp_panel_member_1",
      arcpPanelId: panel.id,
      userId: "chair_1",
      panelRole: "chair",
      attendanceStatus: "expected",
      canSign: true,
      assignedAt,
    };
    const repo = createArcpRepo({
      databaseUrl: "postgres://example/eportfolio",
      events: [],
      panels: [],
      panelMembers: [],
      packages: [] satisfies ArcpEvidencePackage[],
      outcomes: [] satisfies ArcpOutcome[],
      reviewerNotes: [] satisfies ArcpReviewerNote[],
      appeals: [] satisfies ArcpAppeal[],
      actionItems: [] satisfies ArcpActionItem[],
      reviewerAssignments: [] satisfies ArcpReviewerAssignment[],
      accessWindows: [] satisfies ArcpAccessWindow[],
      preparationChecks: [] satisfies ArcpPreparationCheck[],
      activities: [] satisfies Activity[],
    });

    await repo.savePanel(panel);
    await repo.savePanelMember(member);
    const panelInsert = queries.find((query) =>
      query.text.includes("insert into arcp_panels"),
    );
    const memberInsert = queries.find((query) =>
      query.text.includes("insert into arcp_panel_members"),
    );

    expect(panelInsert?.params).toEqual([
      "arcp_panel_1",
      "tenant_1",
      "organisation_1",
      "programme_1",
      "2026-10-01",
      "Autumn ARCP panel",
      "chair_1",
      "planned",
    ]);
    expect(memberInsert?.params).toEqual([
      "arcp_panel_member_1",
      "arcp_panel_1",
      "chair_1",
      "chair",
      "expected",
      true,
      assignedAt,
    ]);
  });

  it("persists access window permission fields through Postgres adapters", async () => {
    const { createArcpRepo } = await import("../repo/index.js");
    const startsAt = new Date("2026-09-24T00:00:00.000Z");
    const endsAt = new Date("2026-10-02T00:00:00.000Z");
    const permissions = {
      portfolioRead: true,
      evidenceRead: true,
      outcomeWrite: false,
      exportPack: true,
    };
    const window: ArcpAccessWindow = {
      id: "access_window_1",
      arcpEventId: "arcp_event_1",
      userId: "reviewer_1",
      portfolioId: "portfolio_1",
      startsAt,
      endsAt,
      permissions,
      grantedByUserId: "admin_1",
      status: "active",
    };
    const repo = createArcpRepo({
      databaseUrl: "postgres://example/eportfolio",
      events: [],
      packages: [] satisfies ArcpEvidencePackage[],
      outcomes: [] satisfies ArcpOutcome[],
      reviewerNotes: [] satisfies ArcpReviewerNote[],
      appeals: [] satisfies ArcpAppeal[],
      actionItems: [] satisfies ArcpActionItem[],
      reviewerAssignments: [] satisfies ArcpReviewerAssignment[],
      accessWindows: [],
      preparationChecks: [] satisfies ArcpPreparationCheck[],
      activities: [] satisfies Activity[],
    });

    await repo.saveAccessWindow(window);
    const accessWindowInsert = queries.find((query) =>
      query.text.includes("insert into arcp_access_windows"),
    );

    expect(accessWindowInsert?.params).toEqual([
      "access_window_1",
      "arcp_event_1",
      "reviewer_1",
      "portfolio_1",
      startsAt,
      endsAt,
      permissions,
      "admin_1",
      "active",
    ]);
  });

  it("persists evidence package detail fields through Postgres adapters", async () => {
    const { createArcpRepo } = await import("../repo/index.js");
    const event: ArcpEvent = {
      id: "arcp_event_package_1",
      tenantId: "tenant_1",
      portfolio: {
        id: "portfolio_1",
        tenantId: "tenant_1",
        ownerUserId: "trainee_1",
        programmeId: "programme_1",
        title: "Training portfolio",
        status: "active",
        visibility: "private",
      },
      programmeId: "programme_1",
      organisationId: "organisation_1",
      reviewPeriodId: "review_period_1",
      arcpType: "annual",
      reviewDate: new Date("2026-10-01T09:00:00.000Z"),
      reviewPeriodStart: new Date("2025-10-01T00:00:00.000Z"),
      reviewPeriodEnd: new Date("2026-09-30T23:59:59.000Z"),
      status: "submitted",
      scheduledByUserId: "admin_1",
      scheduledAt: new Date("2026-07-01T10:00:00.000Z"),
    };
    const outcome: ArcpOutcome = {
      id: "arcp_outcome_1",
      arcpEventId: event.id,
      outcomeCode: "1",
      outcomeLabel: "Satisfactory progress",
      recommendations: "Continue current training plan.",
      conditions: "Complete reflection follow-up.",
      nextReviewDate: new Date("2027-08-01T09:00:00.000Z"),
      extensionRequired: true,
      additionalTrainingTime: "3 months",
      status: "submitted",
    };
    const packages: ArcpEvidencePackage[] = [];
    const repo = createArcpRepo({
      databaseUrl: "postgres://example/eportfolio",
      events: [],
      packages,
      outcomes: [] satisfies ArcpOutcome[],
      reviewerNotes: [] satisfies ArcpReviewerNote[],
      appeals: [] satisfies ArcpAppeal[],
      actionItems: [] satisfies ArcpActionItem[],
      reviewerAssignments: [] satisfies ArcpReviewerAssignment[],
      accessWindows: [] satisfies ArcpAccessWindow[],
      preparationChecks: [] satisfies ArcpPreparationCheck[],
      activities: [] satisfies Activity[],
    });

    await repo.saveSubmittedOutcome({
      event,
      outcome,
      signoffFormSubmissionId: "form_submission_1",
      includedActivityIds: ["activity_1"],
      pdpSummary: {
        generatedAt: "2026-09-30T12:00:00.000Z",
        items: [],
      },
    });
    const packageInsert = queries.find((query) =>
      query.text.includes("insert into arcp_evidence_packages"),
    );
    const outcomeInsert = queries.find((query) =>
      query.text.includes("insert into arcp_outcomes"),
    );

    expect(packageInsert?.params).toEqual([
      packages[0]?.id,
      event.id,
      packages[0]?.generatedAt,
      "reviewer_1",
      [],
      [],
      ["activity_1"],
      null,
      "frozen",
      {
        pdpSummary: {
          generatedAt: "2026-09-30T12:00:00.000Z",
          items: [],
        },
      },
    ]);
    expect(packages[0]).toMatchObject({
      id: expect.any(String),
      arcpEventId: event.id,
      generatedByUserId: "reviewer_1",
      includedFolderIds: [],
      includedReviewIds: [],
      includedActivityIds: ["activity_1"],
      packageStatus: "frozen",
    });
    expect(outcomeInsert?.params).toEqual([
      "arcp_outcome_1",
      event.id,
      "1",
      "Satisfactory progress",
      "Continue current training plan.",
      "Complete reflection follow-up.",
      "2027-08-01",
      true,
      "3 months",
      "submitted",
    ]);
  });

  it("persists signoff and release detail fields through Postgres adapters", async () => {
    const { createArcpRepo } = await import("../repo/index.js");
    const event: ArcpEvent = {
      id: "arcp_event_signoff_1",
      tenantId: "tenant_1",
      portfolio: {
        id: "portfolio_1",
        tenantId: "tenant_1",
        ownerUserId: "trainee_1",
        programmeId: "programme_1",
        title: "Training portfolio",
        status: "active",
        visibility: "private",
      },
      programmeId: "programme_1",
      organisationId: "organisation_1",
      reviewPeriodId: "review_period_1",
      arcpType: "annual",
      reviewDate: new Date("2026-10-01T09:00:00.000Z"),
      reviewPeriodStart: new Date("2025-10-01T00:00:00.000Z"),
      reviewPeriodEnd: new Date("2026-09-30T23:59:59.000Z"),
      status: "signed",
      scheduledByUserId: "admin_1",
      scheduledAt: new Date("2026-07-01T10:00:00.000Z"),
    };
    const outcome: ArcpOutcome = {
      id: "arcp_outcome_signoff_1",
      arcpEventId: event.id,
      outcomeCode: "1",
      outcomeLabel: "Satisfactory progress",
      extensionRequired: false,
      status: "signed",
    };
    const signoff: ArcpSignoff = {
      id: "arcp_signoff_1",
      arcpEventId: event.id,
      formSubmissionId: "form_submission_1",
      signerUserId: "reviewer_1",
      signerRole: "arcp_reviewer",
      signedAt: "2026-10-01T10:00:00.000Z",
      signatureHash: "signature_hash_1",
    };
    const releaseEvent: ArcpReleaseEvent = {
      id: "arcp_release_event_1",
      arcpEventId: event.id,
      releasedByUserId: "reviewer_1",
      releasedAt: "2026-10-01T11:00:00.000Z",
      releaseNote: "Released to trainee",
      status: "released",
    };
    const signoffs: ArcpSignoff[] = [];
    const releaseEvents: ArcpReleaseEvent[] = [];
    const repo = createArcpRepo({
      databaseUrl: "postgres://example/eportfolio",
      events: [],
      packages: [] satisfies ArcpEvidencePackage[],
      outcomes: [] satisfies ArcpOutcome[],
      signoffs,
      releaseEvents,
      reviewerNotes: [] satisfies ArcpReviewerNote[],
      appeals: [] satisfies ArcpAppeal[],
      actionItems: [] satisfies ArcpActionItem[],
      reviewerAssignments: [] satisfies ArcpReviewerAssignment[],
      accessWindows: [] satisfies ArcpAccessWindow[],
      preparationChecks: [] satisfies ArcpPreparationCheck[],
      activities: [] satisfies Activity[],
    });

    await repo.saveSignedOutcome({
      event,
      outcome,
      signoffFormSubmissionId: signoff.formSubmissionId,
      signatureHash: signoff.signatureHash,
      signoff,
    });
    await repo.saveReleasedOutcome({
      event: { ...event, status: "released" },
      outcome: { ...outcome, status: "released" },
      releaseEvent,
    });
    const signoffInsert = queries.find((query) =>
      query.text.includes("insert into arcp_signoffs"),
    );
    const releaseInsert = queries.find((query) =>
      query.text.includes("insert into arcp_release_events"),
    );

    expect(signoffInsert?.params).toEqual([
      "arcp_signoff_1",
      event.id,
      "form_submission_1",
      "reviewer_1",
      "arcp_reviewer",
      "2026-10-01T10:00:00.000Z",
      "signature_hash_1",
      null,
      null,
    ]);
    expect(releaseInsert?.params).toEqual([
      "arcp_release_event_1",
      event.id,
      "reviewer_1",
      "2026-10-01T11:00:00.000Z",
      "Released to trainee",
      "released",
    ]);
    expect(signoffs).toEqual([signoff]);
    expect(releaseEvents).toEqual([releaseEvent]);
  });

  it("persists acknowledgement detail fields through Postgres adapters", async () => {
    const { createArcpRepo } = await import("../repo/index.js");
    const event: ArcpEvent = {
      id: "arcp_event_ack_1",
      tenantId: "tenant_1",
      portfolio: {
        id: "portfolio_1",
        tenantId: "tenant_1",
        ownerUserId: "trainee_1",
        programmeId: "programme_1",
        title: "Training portfolio",
        status: "active",
        visibility: "private",
      },
      programmeId: "programme_1",
      organisationId: "organisation_1",
      reviewPeriodId: "review_period_1",
      arcpType: "annual",
      reviewDate: new Date("2026-10-01T09:00:00.000Z"),
      reviewPeriodStart: new Date("2025-10-01T00:00:00.000Z"),
      reviewPeriodEnd: new Date("2026-09-30T23:59:59.000Z"),
      status: "acknowledged",
      scheduledByUserId: "admin_1",
      scheduledAt: new Date("2026-07-01T10:00:00.000Z"),
    };
    const outcome: ArcpOutcome = {
      id: "arcp_outcome_ack_1",
      arcpEventId: event.id,
      outcomeCode: "1",
      outcomeLabel: "Satisfactory progress",
      extensionRequired: false,
      status: "released",
    };
    const acknowledgement: ArcpAcknowledgement = {
      id: "arcp_acknowledgement_1",
      arcpEventId: event.id,
      traineeUserId: "trainee_1",
      acknowledgedAt: "2026-10-01T12:00:00.000Z",
      acknowledgementText: "I understand this outcome.",
      understandsNotAccepts: true,
      appealIntent: true,
      signatureHash: "ack_signature_hash_1",
      activity: {
        id: "activity_ack_1",
        tenantId: "tenant_1",
        portfolioId: "portfolio_1",
        creatorUserId: "trainee_1",
        ownerUserId: "trainee_1",
        activityType: "arcp_outcome",
        title: "Acknowledged ARCP outcome",
        summary: "I understand this outcome.",
        body: { arcpEventId: event.id },
        visibility: "reviewer_visible",
        submissionStatus: "locked",
        redactionStatus: "not_checked",
        tagIds: [],
        fileIds: [],
        curriculumNodeIds: [],
      },
    };
    const repo = createArcpRepo({
      databaseUrl: "postgres://example/eportfolio",
      events: [],
      packages: [] satisfies ArcpEvidencePackage[],
      outcomes: [] satisfies ArcpOutcome[],
      reviewerNotes: [] satisfies ArcpReviewerNote[],
      appeals: [] satisfies ArcpAppeal[],
      actionItems: [] satisfies ArcpActionItem[],
      reviewerAssignments: [] satisfies ArcpReviewerAssignment[],
      accessWindows: [] satisfies ArcpAccessWindow[],
      preparationChecks: [] satisfies ArcpPreparationCheck[],
      activities: [] satisfies Activity[],
    });

    await repo.saveAcknowledgement({
      event,
      outcome,
      acknowledgement,
    });
    const acknowledgementInsert = queries.find((query) =>
      query.text.includes("insert into arcp_acknowledgements"),
    );

    expect(acknowledgementInsert?.params).toEqual([
      "arcp_acknowledgement_1",
      event.id,
      "trainee_1",
      "2026-10-01T12:00:00.000Z",
      "I understand this outcome.",
      true,
      true,
      "ack_signature_hash_1",
    ]);
  });
});
