import { describe, expect, it } from "vitest";
import { createPortfolioFromProgramme } from "../../evidence/service/index.js";
import {
  canSupervisorAccessPortfolio,
  acceptSupervisorRelationship,
  changeSupervisorRelationshipRole,
  createReviewRequestEvent,
  createSupervisionAction,
  createSupervisionMeeting,
  createSupervisionMeetingAttendee,
  createSupervisorRelationship,
  endSupervisorRelationship,
  extendSupervisorRelationship,
  listReportsForArcpPackage,
  nominateSupervisor,
  requestReview,
  submitSupervisorReport
} from "../service/index.js";

describe("supervision review flow", () => {
  it("tracks supervisor nomination acceptance and ending events", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });
    const nomination = nominateSupervisor({
      portfolio,
      supervisorUserId: "supervisor_4",
      supervisorRole: "clinical_supervisor",
      nominatedByUserId: "trainee_1",
      startsOn: "2026-07-01",
      eventAt: "2026-06-30T09:00:00.000Z"
    });
    const accepted = acceptSupervisorRelationship({
      relationship: nomination.relationship,
      actorUserId: "supervisor_4",
      acceptedAt: "2026-06-30T10:00:00.000Z"
    });
    const extended = extendSupervisorRelationship({
      relationship: accepted.relationship,
      actorUserId: "trainee_1",
      endsOn: "2026-09-30",
      eventAt: "2026-07-15T09:00:00.000Z"
    });
    const roleChanged = changeSupervisorRelationshipRole({
      relationship: extended.relationship,
      actorUserId: "trainee_1",
      supervisorRole: "educational_supervisor",
      eventAt: "2026-07-16T09:00:00.000Z"
    });
    const ended = endSupervisorRelationship({
      relationship: roleChanged.relationship,
      actorUserId: "trainee_1",
      endedAt: "2026-08-01T09:00:00.000Z"
    });

    expect(nomination.relationship).toMatchObject({
      status: "nominated",
      supervisorUserId: "supervisor_4",
      startsOn: "2026-07-01"
    });
    expect(nomination.event.eventType).toBe("nominated");
    expect(accepted.relationship).toMatchObject({
      status: "active",
      acceptedAt: "2026-06-30T10:00:00.000Z"
    });
    expect(accepted.event.eventType).toBe("accepted");
    expect(extended.relationship.endsOn).toBe("2026-09-30");
    expect(extended.event.eventType).toBe("extended");
    expect(roleChanged.relationship.supervisorRole).toBe(
      "educational_supervisor"
    );
    expect(roleChanged.event.eventType).toBe("role_changed");
    expect(ended.relationship).toMatchObject({
      status: "ended",
      endedAt: "2026-08-01T09:00:00.000Z",
      endedByUserId: "trainee_1",
      endsOn: "2026-08-01"
    });
    expect(ended.event.eventType).toBe("ended");
  });

  it("allows supervisor access only for active accepted relationships in date range", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });
    const active = createSupervisorRelationship({
      portfolio,
      supervisorUserId: "supervisor_1",
      supervisorRole: "educational_supervisor",
      startsOn: "2026-06-01",
      endsOn: "2026-07-31",
      acceptedAt: "2026-06-01T09:00:00.000Z"
    });
    const ended = createSupervisorRelationship({
      portfolio,
      supervisorUserId: "supervisor_2",
      supervisorRole: "clinical_supervisor",
      startsOn: "2026-05-01",
      endsOn: "2026-05-31",
      acceptedAt: "2026-05-01T09:00:00.000Z",
      status: "ended"
    });
    const nominated = createSupervisorRelationship({
      portfolio,
      supervisorUserId: "supervisor_3",
      supervisorRole: "clinical_supervisor",
      startsOn: "2026-06-01",
      status: "nominated"
    });

    expect(
      canSupervisorAccessPortfolio({
        relationships: [active, ended, nominated],
        portfolio,
        supervisorUserId: "supervisor_1",
        onDate: "2026-06-30"
      })
    ).toBe(true);
    expect(
      canSupervisorAccessPortfolio({
        relationships: [active, ended, nominated],
        portfolio,
        supervisorUserId: "supervisor_1",
        onDate: "2026-08-01"
      })
    ).toBe(false);
    expect(
      canSupervisorAccessPortfolio({
        relationships: [active, ended, nominated],
        portfolio,
        supervisorUserId: "supervisor_2",
        onDate: "2026-06-30"
      })
    ).toBe(false);
    expect(
      canSupervisorAccessPortfolio({
        relationships: [active, ended, nominated],
        portfolio,
        supervisorUserId: "supervisor_3",
        onDate: "2026-06-30"
      })
    ).toBe(false);
  });

  it("lets a trainee request review and makes submitted supervisor report available to ARCP", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });
    const request = requestReview({
      portfolio,
      requestedByUserId: "trainee_1",
      reviewerUserId: "supervisor_1",
      reviewType: "esr",
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
      message: "Please review my evidence.",
      dueAt: new Date("2026-09-10T00:00:00.000Z"),
      formSubmissionId: "form_submission_1"
    });
    const report = submitSupervisorReport({
      portfolio,
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
      reportType: "educational_supervisor_report",
      supervisorUserId: "supervisor_1",
      formSubmissionId: "form_submission_1",
      submittedAt: new Date("2026-06-29T12:00:00Z")
    });

    expect(request).toMatchObject({
      status: "sent",
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
      dueAt: new Date("2026-09-10T00:00:00.000Z"),
      formSubmissionId: "form_submission_1",
    });
    expect(report.activity).toMatchObject({
      activityType: "supervision",
      submissionStatus: "locked",
      visibility: "reviewer_visible"
    });
    expect(report).toMatchObject({
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
    });
    expect(report.activity.body).toMatchObject({
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
    });
    expect(listReportsForArcpPackage([report])).toEqual([report]);
  });

  it("creates review request lifecycle events", () => {
    expect(
      createReviewRequestEvent({
        reviewRequestId: " review_request_1 ",
        eventType: "sent",
        actorUserId: "trainee_1",
        eventAt: new Date("2026-09-01T09:00:00.000Z"),
        metadata: { reviewType: "esr" },
      }),
    ).toMatchObject({
      reviewRequestId: "review_request_1",
      eventType: "sent",
      actorUserId: "trainee_1",
      eventAt: new Date("2026-09-01T09:00:00.000Z"),
      metadata: { reviewType: "esr" },
    });

    expect(() =>
      createReviewRequestEvent({
        reviewRequestId: "",
        eventType: "sent",
      }),
    ).toThrow("Review request event request id is required.");
  });

  it("creates completed supervision meetings with linked activity", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });
    const meeting = createSupervisionMeeting({
      portfolio,
      supervisorUserId: "supervisor_1",
      meetingType: "regular",
      placementId: "placement_1",
      scheduledAt: new Date("2026-09-15T09:00:00.000Z"),
      occurredAt: new Date("2026-09-15T09:30:00.000Z"),
      location: "Clinic room 2",
      summary: "Reviewed evidence progress.",
      agreedActions: "Add reflective PDP action.",
    });

    expect(meeting).toMatchObject({
      portfolioId: portfolio.id,
      placementId: "placement_1",
      supervisorUserId: "supervisor_1",
      meetingType: "regular",
      status: "completed",
      location: "Clinic room 2",
      summary: "Reviewed evidence progress.",
      agreedActions: "Add reflective PDP action.",
    });
    expect(meeting.activityId).toBe(meeting.activity?.id);
    expect(meeting.activity).toMatchObject({
      activityType: "supervision",
      submissionStatus: "locked",
      visibility: "reviewer_visible",
    });
  });

  it("creates supervision meeting attendees", () => {
    expect(
      createSupervisionMeetingAttendee({
        supervisionMeetingId: " supervision_meeting_1 ",
        userId: " trainee_1 ",
        attendeeRole: "trainee",
        attendanceStatus: "attended",
        metadata: { source: "test" },
      }),
    ).toMatchObject({
      supervisionMeetingId: "supervision_meeting_1",
      userId: "trainee_1",
      attendeeRole: "trainee",
      attendanceStatus: "attended",
      metadata: { source: "test" },
    });

    expect(() =>
      createSupervisionMeetingAttendee({
        supervisionMeetingId: "supervision_meeting_1",
        userId: "",
        attendeeRole: "trainee",
      }),
    ).toThrow("Supervision meeting attendee user id is required.");
  });

  it("creates supervision action items linked to PDP items", () => {
    expect(
      createSupervisionAction({
        supervisionMeetingId: " supervision_meeting_1 ",
        title: " Add reflective PDP action ",
        description: " Capture learning need. ",
        assignedToUserId: " trainee_1 ",
        dueDate: "2026-09-30T12:00:00.000Z",
        linkedPdpItemId: " pdp_item_1 ",
        metadata: { source: "test" },
      }),
    ).toMatchObject({
      supervisionMeetingId: "supervision_meeting_1",
      title: "Add reflective PDP action",
      description: "Capture learning need.",
      assignedToUserId: "trainee_1",
      dueDate: "2026-09-30",
      status: "open",
      linkedPdpItemId: "pdp_item_1",
      metadata: { source: "test" },
    });

    expect(() =>
      createSupervisionAction({
        supervisionMeetingId: "supervision_meeting_1",
        title: "",
      }),
    ).toThrow("Supervision action title is required.");
  });
});
