import { describe, expect, it } from "vitest";
import {
  createPortfolioFromProgramme,
  createDraftActivity,
  submitActivity,
} from "../../evidence/service/index.js";
import {
  acknowledgeOutcome,
  canUseAccessWindow,
  completeActionItem,
  createActionItem,
  createAppeal,
  createArcpPanel,
  createArcpPanelMember,
  createArcpReleaseEvent,
  createArcpSignoff,
  createProfileUpdatePrompts,
  createReviewerAssignment,
  createReviewerNote,
  createReviewerAccessWindow,
  createPreparationChecks,
  freezeEvidencePackage,
  recordOutcome,
  releaseOutcome,
  resolveAppeal,
  revokeReviewerAccessWindow,
  isProfileUpdatePrompt,
  scheduleArcp,
  signOutcome,
} from "../service/index.js";

describe("ARCP flow", () => {
  it("enforces reviewer window, signoff before release, and acknowledgement evidence", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
    });
    const scheduledAt = new Date("2026-07-01T10:00:00Z");
    const event = scheduleArcp({
      portfolio,
      organisationId: "organisation_1",
      reviewPeriodId: "review_period_1",
      arcpType: "annual",
      reviewDate: new Date("2026-08-01T09:00:00Z"),
      reviewPeriodStart: new Date("2025-08-01T00:00:00Z"),
      reviewPeriodEnd: new Date("2026-07-31T23:59:59Z"),
      scheduledByUserId: "admin_1",
      scheduledAt,
    });
    const window = createReviewerAccessWindow({
      event,
      reviewerUserId: "reviewer_1",
      startsAt: new Date("2026-07-25T00:00:00Z"),
      endsAt: new Date("2026-08-02T00:00:00Z"),
    });
    const activity = submitActivity(
      createDraftActivity({
        tenantId: portfolio.tenantId,
        portfolio,
        creatorUserId: "trainee_1",
        activityType: "reflection",
        title: "Review reflection",
      }),
    );
    const { event: submitted, outcome } = recordOutcome({
      event,
      outcomeCode: "1",
      outcomeLabel: "Satisfactory progress",
      recommendations: " Continue current training plan. ",
      conditions: " Complete reflection follow-up. ",
      nextReviewDate: new Date("2027-08-01T09:00:00Z"),
      extensionRequired: true,
      additionalTrainingTime: "3 months",
    });

    expect(event).toMatchObject({
      tenantId: "tenant_1",
      programmeId: "programme_1",
      organisationId: "organisation_1",
      reviewPeriodId: "review_period_1",
      arcpType: "annual",
      scheduledByUserId: "admin_1",
      scheduledAt,
      status: "scheduled",
    });
    expect(outcome).toMatchObject({
      id: expect.any(String),
      recommendations: "Continue current training plan.",
      conditions: "Complete reflection follow-up.",
      nextReviewDate: new Date("2027-08-01T09:00:00Z"),
      extensionRequired: true,
      additionalTrainingTime: "3 months",
      status: "submitted",
    });

    expect(canUseAccessWindow(window, new Date("2026-07-26T12:00:00Z"))).toBe(
      true,
    );
    expect(window.permissions).toEqual({
      portfolioRead: true,
      evidenceRead: true,
      outcomeWrite: true,
      exportPack: false,
    });
    expect(canUseAccessWindow(window, new Date("2026-08-03T12:00:00Z"))).toBe(
      false,
    );
    expect(
      canUseAccessWindow(
        revokeReviewerAccessWindow(window),
        new Date("2026-07-26T12:00:00Z"),
      ),
    ).toBe(false);
    expect(
      freezeEvidencePackage({
        event,
        activities: [activity],
        pdpSummary: {
          generatedAt: "2026-07-31T12:00:00.000Z",
          items: [
            {
              id: "pdp_1",
              title: "Follow-up reflection",
              status: "in_progress",
              evidenceCount: 1,
              openActionCount: 0,
              reviewCount: 1,
            },
          ],
        },
      }),
    ).toMatchObject({
      id: expect.any(String),
      packageStatus: "frozen",
      generatedAt: expect.any(String),
      generatedByUserId: "reviewer_1",
      includedFolderIds: [],
      includedReviewIds: [],
      includedActivityIds: [activity.id],
      pdpSummary: {
        items: [{ title: "Follow-up reflection" }],
      },
    });
    expect(() => releaseOutcome(submitted, outcome)).toThrow(
      "ARCP outcome must be signed before release.",
    );

    const signed = signOutcome(submitted, outcome);
    const signoff = createArcpSignoff({
      event: signed.event,
      formSubmissionId: event.id,
      signatureHash: signed.signatureHash,
    });
    const released = releaseOutcome(signed.event, signed.outcome);
    const releaseEvent = createArcpReleaseEvent({
      event: released.event,
      releaseNote: " Released to trainee. ",
    });
    const acknowledged = acknowledgeOutcome({
      event: released.event,
      traineeUserId: "trainee_1",
      acknowledgementText: " I understand this outcome. ",
      acknowledgedAt: "2026-10-01T12:00:00.000Z",
    });

    expect(signoff).toMatchObject({
      id: expect.any(String),
      arcpEventId: event.id,
      formSubmissionId: event.id,
      signerUserId: "reviewer_1",
      signerRole: "arcp_reviewer",
      signedAt: expect.any(String),
      signatureHash: signed.signatureHash,
    });
    expect(releaseEvent).toMatchObject({
      id: expect.any(String),
      arcpEventId: event.id,
      releasedByUserId: "reviewer_1",
      releasedAt: expect.any(String),
      releaseNote: "Released to trainee.",
      status: "released",
    });
    expect(acknowledged.event.status).toBe("acknowledged");
    expect(acknowledged.acknowledgement).toMatchObject({
      id: expect.any(String),
      arcpEventId: event.id,
      traineeUserId: "trainee_1",
      acknowledgedAt: "2026-10-01T12:00:00.000Z",
      acknowledgementText: "I understand this outcome.",
      understandsNotAccepts: true,
      appealIntent: false,
      signatureHash: expect.any(String),
    });
    expect(acknowledged.acknowledgement.signatureHash).toHaveLength(64);
    expect(acknowledged.acknowledgement.activity).toMatchObject({
      activityType: "arcp_outcome",
      submissionStatus: "locked",
    });
    expect(
      createReviewerNote({
        arcpEventId: event.id,
        reviewerUserId: "reviewer_1",
        noteText: " Panel discussion note captured. ",
      }),
    ).toMatchObject({
      arcpEventId: event.id,
      reviewerUserId: "reviewer_1",
      noteText: "Panel discussion note captured.",
      visibility: "panel",
    });

    const appeal = createAppeal({
      event: acknowledged.event,
      raisedByUserId: "trainee_1",
      appealReason: " I want this reviewed. ",
    });
    expect(
      resolveAppeal({
        appeal,
        status: "upheld",
        outcomeNotes: " Appeal accepted. ",
      }),
    ).toMatchObject({
      status: "upheld",
      appealReason: "I want this reviewed.",
      outcomeNotes: "Appeal accepted.",
      resolvedAt: expect.any(String),
    });

    const actionItem = createActionItem({
      arcpEventId: event.id,
      assignedToUserId: "trainee_1",
      title: " Upload updated PDP evidence ",
      description: " Before next panel ",
      dueDate: "2026-09-01",
    });
    expect(completeActionItem(actionItem)).toMatchObject({
      title: "Upload updated PDP evidence",
      description: "Before next panel",
      status: "complete",
    });

    const prompts = createProfileUpdatePrompts({
      arcpEventId: event.id,
      assignedToUserId: "trainee_1",
    });
    expect(prompts).toHaveLength(2);
    expect(prompts.every(isProfileUpdatePrompt)).toBe(true);
    expect(prompts[0]).toMatchObject({
      title: "Update profile before ARCP",
      assignedToUserId: "trainee_1",
      dueDate: "2026-09-24",
      status: "open",
    });

    expect(
      createArcpPanel({
        tenantId: "tenant_1",
        organisationId: "organisation_1",
        programmeId: "programme_1",
        panelDate: new Date("2026-08-01T09:00:00Z"),
        name: " August ARCP panel ",
        chairUserId: " chair_1 ",
      }),
    ).toMatchObject({
      tenantId: "tenant_1",
      organisationId: "organisation_1",
      programmeId: "programme_1",
      name: "August ARCP panel",
      chairUserId: "chair_1",
      status: "planned",
    });
    expect(
      createArcpPanelMember({
        arcpPanelId: " panel_1 ",
        userId: " reviewer_1 ",
        panelRole: "chair",
      }),
    ).toMatchObject({
      arcpPanelId: "panel_1",
      userId: "reviewer_1",
      panelRole: "chair",
      attendanceStatus: "expected",
      canSign: true,
      assignedAt: expect.any(Date),
    });

    expect(
      createReviewerAssignment({
        arcpEventId: event.id,
        reviewerUserId: " reviewer_1 ",
        assignedByUserId: "admin_1",
      }),
    ).toMatchObject({
      arcpEventId: event.id,
      reviewerUserId: "reviewer_1",
      assignedByUserId: "admin_1",
      status: "active",
      assignedAt: expect.any(String),
    });

    expect(
      createPreparationChecks({
        event,
        submittedActivityCount: 1,
        msfReportCount: 0,
      }),
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          checkKey: "required_forms_present",
          checkStatus: "pass",
        }),
        expect.objectContaining({
          checkKey: "msf_complete",
          checkStatus: "warning",
        }),
      ]),
    );
  });
});
