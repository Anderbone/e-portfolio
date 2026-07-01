import { randomUUID } from "node:crypto";
import type { Activity, PdpReviewSummary, Portfolio } from "../../evidence/types/index.js";
import {
  supervisionFeatureName,
  type ReviewRequest,
  type ReviewRequestEvent,
  type SupervisionAction,
  type SupervisionMeeting,
  type SupervisionMeetingAttendee,
  type SupervisorRelationship,
  type SupervisorRelationshipEvent,
  type SupervisorReport
} from "../types/index.js";

export function createSupervisionService() {
  return {
    feature: supervisionFeatureName,
    createSupervisorRelationship,
    createSupervisorRelationshipEvent,
    nominateSupervisor,
    acceptSupervisorRelationship,
    endSupervisorRelationship,
    extendSupervisorRelationship,
    changeSupervisorRelationshipRole,
    canSupervisorAccessPortfolio,
    requestReview,
    createReviewRequestEvent,
    createSupervisionMeeting,
    createSupervisionMeetingAttendee,
    createSupervisionAction,
    submitSupervisorReport,
    listReportsForArcpPackage
  };
}

export function createSupervisorRelationshipEvent(input: {
  supervisorRelationshipId: string;
  eventType: SupervisorRelationshipEvent["eventType"];
  actorUserId?: string;
  eventAt?: string;
  notes?: string;
}): SupervisorRelationshipEvent {
  return {
    id: randomUUID(),
    supervisorRelationshipId: input.supervisorRelationshipId,
    eventType: input.eventType,
    actorUserId: input.actorUserId,
    eventAt: input.eventAt ?? new Date().toISOString(),
    notes: input.notes?.trim() || undefined
  };
}

export function createSupervisorRelationship(input: {
  portfolio: Portfolio;
  supervisorUserId: string;
  supervisorRole: SupervisorRelationship["supervisorRole"];
  startsOn?: string;
  endsOn?: string;
  nominatedByUserId?: string;
  acceptedAt?: string;
  status?: SupervisorRelationship["status"];
}): SupervisorRelationship {
  return {
    id: randomUUID(),
    portfolioId: input.portfolio.id,
    traineeUserId: input.portfolio.ownerUserId,
    supervisorUserId: input.supervisorUserId,
    supervisorRole: input.supervisorRole,
    startsOn: input.startsOn,
    endsOn: input.endsOn,
    nominatedByUserId: input.nominatedByUserId,
    acceptedAt: input.acceptedAt,
    status: input.status ?? "active"
  };
}

export function nominateSupervisor(input: {
  portfolio: Portfolio;
  supervisorUserId: string;
  supervisorRole: SupervisorRelationship["supervisorRole"];
  nominatedByUserId: string;
  startsOn?: string;
  endsOn?: string;
  eventAt?: string;
  notes?: string;
}) {
  const relationship = createSupervisorRelationship({
    portfolio: input.portfolio,
    supervisorUserId: input.supervisorUserId,
    supervisorRole: input.supervisorRole,
    startsOn: input.startsOn,
    endsOn: input.endsOn,
    nominatedByUserId: input.nominatedByUserId,
    status: "nominated"
  });

  return {
    relationship,
    event: createSupervisorRelationshipEvent({
      supervisorRelationshipId: relationship.id,
      eventType: "nominated",
      actorUserId: input.nominatedByUserId,
      eventAt: input.eventAt,
      notes: input.notes ?? `Nominated ${input.supervisorUserId}`
    })
  };
}

export function acceptSupervisorRelationship(input: {
  relationship: SupervisorRelationship;
  actorUserId: string;
  acceptedAt?: string;
  notes?: string;
}) {
  const acceptedAt = input.acceptedAt ?? new Date().toISOString();
  const relationship: SupervisorRelationship = {
    ...input.relationship,
    acceptedAt,
    status: "active"
  };

  return {
    relationship,
    event: createSupervisorRelationshipEvent({
      supervisorRelationshipId: relationship.id,
      eventType: "accepted",
      actorUserId: input.actorUserId,
      eventAt: acceptedAt,
      notes: input.notes ?? "Supervisor relationship accepted"
    })
  };
}

export function endSupervisorRelationship(input: {
  relationship: SupervisorRelationship;
  actorUserId: string;
  endedAt?: string;
  endsOn?: string;
  notes?: string;
}) {
  const endedAt = input.endedAt ?? new Date().toISOString();
  const relationship: SupervisorRelationship = {
    ...input.relationship,
    endedAt,
    endedByUserId: input.actorUserId,
    endsOn: input.endsOn ?? endedAt.slice(0, 10),
    status: "ended"
  };

  return {
    relationship,
    event: createSupervisorRelationshipEvent({
      supervisorRelationshipId: relationship.id,
      eventType: "ended",
      actorUserId: input.actorUserId,
      eventAt: endedAt,
      notes: input.notes ?? "Supervisor relationship ended"
    })
  };
}

export function extendSupervisorRelationship(input: {
  relationship: SupervisorRelationship;
  actorUserId: string;
  endsOn: string;
  eventAt?: string;
  notes?: string;
}) {
  const eventAt = input.eventAt ?? new Date().toISOString();
  const relationship: SupervisorRelationship = {
    ...input.relationship,
    endsOn: input.endsOn
  };

  return {
    relationship,
    event: createSupervisorRelationshipEvent({
      supervisorRelationshipId: relationship.id,
      eventType: "extended",
      actorUserId: input.actorUserId,
      eventAt,
      notes: input.notes ?? `Supervisor relationship extended to ${input.endsOn}`
    })
  };
}

export function changeSupervisorRelationshipRole(input: {
  relationship: SupervisorRelationship;
  actorUserId: string;
  supervisorRole: SupervisorRelationship["supervisorRole"];
  eventAt?: string;
  notes?: string;
}) {
  const eventAt = input.eventAt ?? new Date().toISOString();
  const previousRole = input.relationship.supervisorRole;
  const relationship: SupervisorRelationship = {
    ...input.relationship,
    supervisorRole: input.supervisorRole
  };

  return {
    relationship,
    event: createSupervisorRelationshipEvent({
      supervisorRelationshipId: relationship.id,
      eventType: "role_changed",
      actorUserId: input.actorUserId,
      eventAt,
      notes:
        input.notes ??
        `Supervisor role changed from ${previousRole} to ${input.supervisorRole}`
    })
  };
}

export function canSupervisorAccessPortfolio(input: {
  relationships: readonly SupervisorRelationship[];
  portfolio: Portfolio;
  supervisorUserId: string;
  onDate?: string;
}) {
  const onDate = input.onDate ?? new Date().toISOString().slice(0, 10);

  return input.relationships.some(
    (relationship) =>
      relationship.portfolioId === input.portfolio.id &&
      relationship.traineeUserId === input.portfolio.ownerUserId &&
      relationship.supervisorUserId === input.supervisorUserId &&
      relationship.status === "active" &&
      Boolean(relationship.acceptedAt) &&
      !relationship.endedAt &&
      (!relationship.startsOn || relationship.startsOn <= onDate) &&
      (!relationship.endsOn || relationship.endsOn >= onDate)
  );
}

export function requestReview(input: {
  portfolio: Portfolio;
  requestedByUserId: string;
  reviewerUserId?: string;
  reviewerEmail?: string;
  reviewType: ReviewRequest["reviewType"];
  placementId?: string;
  reviewPeriodId?: string;
  message?: string;
  dueAt?: Date;
  formSubmissionId?: string;
}): ReviewRequest {
  return {
    id: randomUUID(),
    portfolioId: input.portfolio.id,
    reviewType: input.reviewType,
    requestedByUserId: input.requestedByUserId,
    reviewerUserId: input.reviewerUserId,
    reviewerEmail: input.reviewerEmail,
    placementId: input.placementId,
    reviewPeriodId: input.reviewPeriodId,
    message: input.message,
    dueAt: input.dueAt,
    status: "sent",
    formSubmissionId: input.formSubmissionId
  };
}

export function createReviewRequestEvent(input: {
  reviewRequestId: string;
  eventType: ReviewRequestEvent["eventType"];
  actorUserId?: string;
  eventAt?: Date;
  metadata?: Record<string, unknown>;
}): ReviewRequestEvent {
  const reviewRequestId = input.reviewRequestId.trim();
  if (!reviewRequestId) {
    throw new Error("Review request event request id is required.");
  }

  return {
    id: randomUUID(),
    reviewRequestId,
    eventType: input.eventType,
    actorUserId: input.actorUserId,
    eventAt: input.eventAt ?? new Date(),
    metadata: input.metadata ?? {},
  };
}

export function createSupervisionMeeting(input: {
  portfolio: Portfolio;
  supervisorUserId: string;
  meetingType: SupervisionMeeting["meetingType"];
  placementId?: string;
  scheduledAt?: Date;
  occurredAt?: Date;
  location?: string;
  status?: SupervisionMeeting["status"];
  summary?: string;
  agreedActions?: string;
  metadata?: Record<string, unknown>;
}): SupervisionMeeting {
  const supervisorUserId = input.supervisorUserId.trim();
  if (!supervisorUserId) {
    throw new Error("Supervision meeting supervisor user id is required.");
  }
  if (!["induction", "regular", "end_of_post", "concern", "career", "pastoral"].includes(input.meetingType)) {
    throw new Error("Supervision meeting type is not supported.");
  }

  const status = input.status ?? (input.occurredAt ? "completed" : "scheduled");
  if (!["scheduled", "completed", "cancelled", "missed"].includes(status)) {
    throw new Error("Supervision meeting status is not supported.");
  }

  const activity =
    status === "completed"
      ? createSupervisionMeetingActivity({
          portfolio: input.portfolio,
          supervisorUserId,
          meetingType: input.meetingType,
          occurredAt: input.occurredAt ?? input.scheduledAt ?? new Date(),
          summary: input.summary,
          agreedActions: input.agreedActions,
        })
      : undefined;

  return {
    id: randomUUID(),
    portfolioId: input.portfolio.id,
    placementId: input.placementId,
    supervisorUserId,
    meetingType: input.meetingType,
    scheduledAt: input.scheduledAt,
    occurredAt: input.occurredAt,
    location: input.location?.trim() || undefined,
    status,
    summary: input.summary?.trim() || undefined,
    agreedActions: input.agreedActions?.trim() || undefined,
    activityId: activity?.id,
    activity,
    metadata: input.metadata ?? {},
  };
}

export function createSupervisionMeetingAttendee(input: {
  supervisionMeetingId: string;
  userId: string;
  attendeeRole: SupervisionMeetingAttendee["attendeeRole"];
  attendanceStatus?: SupervisionMeetingAttendee["attendanceStatus"];
  metadata?: Record<string, unknown>;
}): SupervisionMeetingAttendee {
  const supervisionMeetingId = input.supervisionMeetingId.trim();
  const userId = input.userId.trim();
  if (!supervisionMeetingId) {
    throw new Error("Supervision meeting attendee meeting id is required.");
  }
  if (!userId) {
    throw new Error("Supervision meeting attendee user id is required.");
  }
  if (!["trainee", "supervisor", "observer"].includes(input.attendeeRole)) {
    throw new Error("Supervision meeting attendee role is not supported.");
  }

  const attendanceStatus = input.attendanceStatus ?? "expected";
  if (!["expected", "attended", "apologised", "missed"].includes(attendanceStatus)) {
    throw new Error("Supervision meeting attendee attendance status is not supported.");
  }

  return {
    id: randomUUID(),
    supervisionMeetingId,
    userId,
    attendeeRole: input.attendeeRole,
    attendanceStatus,
    metadata: input.metadata ?? {},
  };
}

export function createSupervisionAction(input: {
  supervisionMeetingId: string;
  title: string;
  description?: string;
  assignedToUserId?: string;
  dueDate?: string;
  status?: SupervisionAction["status"];
  linkedPdpItemId?: string;
  metadata?: Record<string, unknown>;
}): SupervisionAction {
  const supervisionMeetingId = input.supervisionMeetingId.trim();
  const title = input.title.trim();
  if (!supervisionMeetingId) {
    throw new Error("Supervision action meeting id is required.");
  }
  if (!title) {
    throw new Error("Supervision action title is required.");
  }

  const status = input.status ?? "open";
  if (!["open", "in_progress", "completed", "cancelled"].includes(status)) {
    throw new Error("Supervision action status is not supported.");
  }

  return {
    id: randomUUID(),
    supervisionMeetingId,
    title,
    description: input.description?.trim() || undefined,
    assignedToUserId: input.assignedToUserId?.trim() || undefined,
    dueDate: input.dueDate?.trim().slice(0, 10) || undefined,
    status,
    linkedPdpItemId: input.linkedPdpItemId?.trim() || undefined,
    metadata: input.metadata ?? {},
  };
}

export function submitSupervisorReport(input: {
  portfolio: Portfolio;
  placementId?: string;
  reviewPeriodId?: string;
  reportType: SupervisorReport["reportType"];
  supervisorUserId: string;
  formSubmissionId: string;
  submittedAt?: Date;
  pdpSummary?: PdpReviewSummary;
}): SupervisorReport {
  const submittedAt = input.submittedAt ?? new Date();
  const activity: Activity = {
    id: randomUUID(),
    tenantId: input.portfolio.tenantId,
    portfolioId: input.portfolio.id,
    creatorUserId: input.supervisorUserId,
    ownerUserId: input.portfolio.ownerUserId,
    activityType: "supervision",
    title: input.reportType.replaceAll("_", " "),
    summary: "Submitted supervisor report",
    body: {
      formSubmissionId: input.formSubmissionId,
      placementId: input.placementId,
      reviewPeriodId: input.reviewPeriodId,
      submittedAt: submittedAt.toISOString()
    },
    visibility: "reviewer_visible",
    submissionStatus: "locked",
    redactionStatus: "not_checked",
    tagIds: [],
    fileIds: [],
    curriculumNodeIds: []
  };

  return {
    id: randomUUID(),
    portfolioId: input.portfolio.id,
    placementId: input.placementId,
    reviewPeriodId: input.reviewPeriodId,
    reportType: input.reportType,
    supervisorUserId: input.supervisorUserId,
    formSubmissionId: input.formSubmissionId,
    status: "submitted",
    submittedAt,
    activity,
    pdpSummary: input.pdpSummary
  };
}

function createSupervisionMeetingActivity(input: {
  portfolio: Portfolio;
  supervisorUserId: string;
  meetingType: SupervisionMeeting["meetingType"];
  occurredAt: Date;
  summary?: string;
  agreedActions?: string;
}): Activity {
  return {
    id: randomUUID(),
    tenantId: input.portfolio.tenantId,
    portfolioId: input.portfolio.id,
    creatorUserId: input.supervisorUserId,
    ownerUserId: input.portfolio.ownerUserId,
    activityType: "supervision",
    title: `${input.meetingType.replaceAll("_", " ")} supervision meeting`,
    summary: input.summary ?? "Completed supervision meeting",
    body: {
      meetingType: input.meetingType,
      occurredAt: input.occurredAt.toISOString(),
      agreedActions: input.agreedActions,
    },
    visibility: "reviewer_visible",
    submissionStatus: "locked",
    redactionStatus: "not_checked",
    tagIds: [],
    fileIds: [],
    curriculumNodeIds: [],
  };
}

export function listReportsForArcpPackage(reports: readonly SupervisorReport[]) {
  return reports.filter(
    (report) =>
      (report.status === "submitted" || report.status === "signed" || report.status === "released") &&
      report.activity.submissionStatus === "locked"
  );
}
