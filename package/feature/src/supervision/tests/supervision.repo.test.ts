import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Activity } from "../../evidence/types/index.js";
import type {
  ReviewRequest,
  ReviewRequestEvent,
  SupervisionAction,
  SupervisionMeeting,
  SupervisionMeetingAttendee,
  SupervisorReport,
} from "../types/index.js";

const { queries, fakePool } = vi.hoisted(() => {
  const queryLog: { text: string; params?: unknown[] }[] = [];
  return {
    queries: queryLog,
    fakePool: {
      async query(text: string, params?: unknown[]) {
        queryLog.push({ text, params });
        if (text.includes("from review_requests")) {
          return {
            rows: [
              {
                id: "review_request_1",
                portfolio_id: "portfolio_1",
                review_type: "esr",
                requested_by_user_id: "trainee_1",
                reviewer_user_id: "supervisor_1",
                reviewer_email: null,
                placement_id: "placement_1",
                review_period_id: "review_period_1",
                message: "Please review my evidence.",
                due_at: "2026-09-10T00:00:00.000Z",
                status: "sent",
                form_submission_id: "form_submission_1",
              },
            ],
          };
        }
        if (text.includes("from review_request_events")) {
          return {
            rows: [
              {
                id: "review_request_event_1",
                review_request_id: "review_request_1",
                event_type: "sent",
                actor_user_id: "trainee_1",
                event_at: "2026-09-01T09:00:00.000Z",
                metadata_jsonb: { reviewType: "esr" },
              },
            ],
          };
        }
        if (text.includes("from supervision_meetings")) {
          return {
            rows: [
              {
                id: "supervision_meeting_1",
                portfolio_id: "portfolio_1",
                placement_id: "placement_1",
                supervisor_user_id: "supervisor_1",
                meeting_type: "regular",
                scheduled_at: "2026-09-15T09:00:00.000Z",
                occurred_at: "2026-09-15T09:30:00.000Z",
                location: "Clinic room 2",
                status: "completed",
                summary: "Reviewed evidence progress.",
                agreed_actions: "Add reflective PDP action.",
                activity_id: "activity_1",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("from supervision_meeting_attendees")) {
          return {
            rows: [
              {
                id: "supervision_meeting_attendee_1",
                supervision_meeting_id: "supervision_meeting_1",
                user_id: "trainee_1",
                attendee_role: "trainee",
                attendance_status: "attended",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("from supervision_actions")) {
          return {
            rows: [
              {
                id: "supervision_action_1",
                supervision_meeting_id: "supervision_meeting_1",
                title: "Add reflective PDP action",
                description: "Capture learning need.",
                assigned_to_user_id: "trainee_1",
                due_date: "2026-09-30",
                status: "open",
                linked_pdp_item_id: "pdp_item_1",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("from supervisor_reports")) {
          return {
            rows: [
              {
                id: "supervisor_report_1",
                portfolio_id: "portfolio_1",
                placement_id: "placement_1",
                review_period_id: "review_period_1",
                report_type: "educational_supervisor_report",
                supervisor_user_id: "supervisor_1",
                form_submission_id: "form_submission_1",
                status: "submitted",
                submitted_at: "2026-06-29T12:00:00.000Z",
                activity_id: "activity_1",
                tenant_id: "tenant_1",
                creator_user_id: "supervisor_1",
                owner_user_id: "trainee_1",
                activity_type: "supervision",
                title: "educational supervisor report",
                summary: "Submitted supervisor report",
                body_jsonb: { formSubmissionId: "form_submission_1" },
                visibility: "reviewer_visible",
                submission_status: "locked",
                metadata_jsonb: {
                  tagIds: [],
                  fileIds: [],
                  curriculumNodeIds: [],
                },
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
}));

describe("supervision repository review requests", () => {
  beforeEach(() => {
    queries.length = 0;
  });

  it("persists and hydrates review request detail fields through Postgres adapters", async () => {
    const { createSupervisionRepo } = await import("../repo/index.js");
    const dueAt = new Date("2026-09-10T00:00:00.000Z");
    const request: ReviewRequest = {
      id: "review_request_1",
      portfolioId: "portfolio_1",
      reviewType: "esr",
      requestedByUserId: "trainee_1",
      reviewerUserId: "supervisor_1",
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
      message: "Please review my evidence.",
      dueAt,
      status: "sent",
      formSubmissionId: "form_submission_1",
    };
    const repo = createSupervisionRepo({
      databaseUrl: "postgres://example/eportfolio",
      reviewRequests: [],
      supervisorReports: [] satisfies SupervisorReport[],
      activities: [] satisfies Activity[],
    });

    await repo.saveReviewRequest(request);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into review_requests"),
    );
    expect(insertQuery?.params).toEqual([
      "review_request_1",
      "portfolio_1",
      "esr",
      "trainee_1",
      "supervisor_1",
      null,
      "placement_1",
      "review_period_1",
      "Please review my evidence.",
      dueAt,
      "sent",
      "form_submission_1",
    ]);

    await expect(repo.listReviewRequests("portfolio_1")).resolves.toEqual([
      expect.objectContaining({
        id: "review_request_1",
        portfolioId: "portfolio_1",
        reviewType: "esr",
        requestedByUserId: "trainee_1",
        reviewerUserId: "supervisor_1",
        placementId: "placement_1",
        reviewPeriodId: "review_period_1",
        dueAt,
        status: "sent",
        formSubmissionId: "form_submission_1",
      }),
    ]);
  });

  it("persists and hydrates review request events through Postgres adapters", async () => {
    const { createSupervisionRepo } = await import("../repo/index.js");
    const eventAt = new Date("2026-09-01T09:00:00.000Z");
    const event: ReviewRequestEvent = {
      id: "review_request_event_1",
      reviewRequestId: "review_request_1",
      eventType: "sent",
      actorUserId: "trainee_1",
      eventAt,
      metadata: { reviewType: "esr" },
    };
    const repo = createSupervisionRepo({
      databaseUrl: "postgres://example/eportfolio",
      reviewRequests: [],
      reviewRequestEvents: [],
      supervisorReports: [] satisfies SupervisorReport[],
      activities: [] satisfies Activity[],
    });

    await repo.saveReviewRequestEvent(event);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into review_request_events"),
    );
    expect(insertQuery?.params).toEqual([
      "review_request_event_1",
      "review_request_1",
      "sent",
      "trainee_1",
      eventAt,
      { reviewType: "esr" },
    ]);

    await expect(
      repo.listReviewRequestEvents("review_request_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "review_request_event_1",
        reviewRequestId: "review_request_1",
        eventType: "sent",
        actorUserId: "trainee_1",
        eventAt,
        metadata: { reviewType: "esr" },
      }),
    ]);
  });

  it("persists and hydrates supervision meetings through Postgres adapters", async () => {
    const { createSupervisionRepo } = await import("../repo/index.js");
    const scheduledAt = new Date("2026-09-15T09:00:00.000Z");
    const occurredAt = new Date("2026-09-15T09:30:00.000Z");
    const activity: Activity = {
      id: "activity_1",
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      creatorUserId: "supervisor_1",
      ownerUserId: "trainee_1",
      activityType: "supervision",
      title: "regular supervision meeting",
      summary: "Reviewed evidence progress.",
      body: { meetingType: "regular" },
      visibility: "reviewer_visible",
      submissionStatus: "locked",
      redactionStatus: "not_checked",
      tagIds: [],
      fileIds: [],
      curriculumNodeIds: [],
    };
    const meeting: SupervisionMeeting = {
      id: "supervision_meeting_1",
      portfolioId: "portfolio_1",
      placementId: "placement_1",
      supervisorUserId: "supervisor_1",
      meetingType: "regular",
      scheduledAt,
      occurredAt,
      location: "Clinic room 2",
      status: "completed",
      summary: "Reviewed evidence progress.",
      agreedActions: "Add reflective PDP action.",
      activityId: activity.id,
      activity,
      metadata: { source: "test" },
    };
    const repo = createSupervisionRepo({
      databaseUrl: "postgres://example/eportfolio",
      reviewRequests: [],
      supervisionMeetings: [],
      supervisorReports: [] satisfies SupervisorReport[],
      activities: [] satisfies Activity[],
    });

    await repo.saveSupervisionMeeting(meeting);
    const meetingInsert = queries.find((query) =>
      query.text.includes("insert into supervision_meetings"),
    );
    expect(meetingInsert?.params).toEqual([
      "supervision_meeting_1",
      "portfolio_1",
      "placement_1",
      "supervisor_1",
      "regular",
      scheduledAt,
      occurredAt,
      "Clinic room 2",
      "completed",
      "Reviewed evidence progress.",
      "Add reflective PDP action.",
      "activity_1",
      { source: "test" },
    ]);

    await expect(repo.listSupervisionMeetings("portfolio_1")).resolves.toEqual([
      expect.objectContaining({
        id: "supervision_meeting_1",
        portfolioId: "portfolio_1",
        placementId: "placement_1",
        supervisorUserId: "supervisor_1",
        meetingType: "regular",
        scheduledAt,
        occurredAt,
        status: "completed",
        activityId: "activity_1",
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates supervision meeting attendees through Postgres adapters", async () => {
    const { createSupervisionRepo } = await import("../repo/index.js");
    const attendee: SupervisionMeetingAttendee = {
      id: "supervision_meeting_attendee_1",
      supervisionMeetingId: "supervision_meeting_1",
      userId: "trainee_1",
      attendeeRole: "trainee",
      attendanceStatus: "attended",
      metadata: { source: "test" },
    };
    const repo = createSupervisionRepo({
      databaseUrl: "postgres://example/eportfolio",
      reviewRequests: [],
      supervisionMeetingAttendees: [],
      supervisorReports: [] satisfies SupervisorReport[],
      activities: [] satisfies Activity[],
    });

    await repo.saveSupervisionMeetingAttendee(attendee);
    const attendeeInsert = queries.find((query) =>
      query.text.includes("insert into supervision_meeting_attendees"),
    );
    expect(attendeeInsert?.params).toEqual([
      "supervision_meeting_attendee_1",
      "supervision_meeting_1",
      "trainee_1",
      "trainee",
      "attended",
      { source: "test" },
    ]);

    await expect(
      repo.listSupervisionMeetingAttendees("supervision_meeting_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "supervision_meeting_attendee_1",
        supervisionMeetingId: "supervision_meeting_1",
        userId: "trainee_1",
        attendeeRole: "trainee",
        attendanceStatus: "attended",
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates supervision actions through Postgres adapters", async () => {
    const { createSupervisionRepo } = await import("../repo/index.js");
    const action: SupervisionAction = {
      id: "supervision_action_1",
      supervisionMeetingId: "supervision_meeting_1",
      title: "Add reflective PDP action",
      description: "Capture learning need.",
      assignedToUserId: "trainee_1",
      dueDate: "2026-09-30",
      status: "open",
      linkedPdpItemId: "pdp_item_1",
      metadata: { source: "test" },
    };
    const repo = createSupervisionRepo({
      databaseUrl: "postgres://example/eportfolio",
      reviewRequests: [],
      supervisionActions: [],
      supervisorReports: [] satisfies SupervisorReport[],
      activities: [] satisfies Activity[],
    });

    await repo.saveSupervisionAction(action);
    const actionInsert = queries.find((query) =>
      query.text.includes("insert into supervision_actions"),
    );
    expect(actionInsert?.params).toEqual([
      "supervision_action_1",
      "supervision_meeting_1",
      "Add reflective PDP action",
      "Capture learning need.",
      "trainee_1",
      "2026-09-30",
      "open",
      "pdp_item_1",
      { source: "test" },
    ]);

    await expect(
      repo.listSupervisionActions("supervision_meeting_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "supervision_action_1",
        supervisionMeetingId: "supervision_meeting_1",
        title: "Add reflective PDP action",
        assignedToUserId: "trainee_1",
        dueDate: "2026-09-30",
        status: "open",
        linkedPdpItemId: "pdp_item_1",
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates supervisor report placement and review period fields", async () => {
    const { createSupervisionRepo } = await import("../repo/index.js");
    const submittedAt = new Date("2026-06-29T12:00:00.000Z");
    const activity: Activity = {
      id: "activity_1",
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      creatorUserId: "supervisor_1",
      ownerUserId: "trainee_1",
      activityType: "supervision",
      title: "educational supervisor report",
      summary: "Submitted supervisor report",
      body: { formSubmissionId: "form_submission_1" },
      visibility: "reviewer_visible",
      submissionStatus: "locked",
      redactionStatus: "not_checked",
      tagIds: [],
      fileIds: [],
      curriculumNodeIds: [],
    };
    const report: SupervisorReport = {
      id: "supervisor_report_1",
      portfolioId: "portfolio_1",
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
      reportType: "educational_supervisor_report",
      supervisorUserId: "supervisor_1",
      formSubmissionId: "form_submission_1",
      status: "submitted",
      submittedAt,
      activity,
    };
    const repo = createSupervisionRepo({
      databaseUrl: "postgres://example/eportfolio",
      reviewRequests: [],
      supervisorReports: [],
      activities: [] satisfies Activity[],
    });

    await repo.saveSupervisorReport(report);
    const reportInsert = queries.find((query) =>
      query.text.includes("insert into supervisor_reports"),
    );
    expect(reportInsert?.params).toEqual([
      "supervisor_report_1",
      "portfolio_1",
      "placement_1",
      "review_period_1",
      "educational_supervisor_report",
      "supervisor_1",
      "form_submission_1",
      "submitted",
      submittedAt,
    ]);

    await expect(repo.listSupervisorReports("portfolio_1")).resolves.toEqual([
      expect.objectContaining({
        id: "supervisor_report_1",
        portfolioId: "portfolio_1",
        placementId: "placement_1",
        reviewPeriodId: "review_period_1",
        reportType: "educational_supervisor_report",
        supervisorUserId: "supervisor_1",
        formSubmissionId: "form_submission_1",
        status: "submitted",
        submittedAt,
      }),
    ]);
  });
});
