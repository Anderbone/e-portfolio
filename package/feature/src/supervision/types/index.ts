import type { Activity, PdpReviewSummary } from "../../evidence/types/index.js";

export const supervisionFeatureName = "supervision" as const;

export type SupervisorRelationship = {
  id: string;
  portfolioId: string;
  traineeUserId: string;
  supervisorUserId: string;
  supervisorRole:
    | "clinical_supervisor"
    | "educational_supervisor"
    | "mentor"
    | "appraiser"
    | "tpd";
  placementId?: string;
  startsOn?: string;
  endsOn?: string;
  nominatedByUserId?: string;
  acceptedAt?: string;
  endedAt?: string;
  endedByUserId?: string;
  status: "nominated" | "active" | "ended" | "rejected";
};

export type SupervisorRelationshipEvent = {
  id: string;
  supervisorRelationshipId: string;
  eventType: "nominated" | "accepted" | "ended" | "extended" | "role_changed";
  actorUserId?: string;
  eventAt: string;
  notes?: string;
};

export type ReviewRequest = {
  id: string;
  portfolioId: string;
  reviewType: "induction" | "supervision_session" | "psr" | "esr" | "arcp_es_summary" | "custom";
  requestedByUserId: string;
  reviewerUserId?: string;
  reviewerEmail?: string;
  placementId?: string;
  reviewPeriodId?: string;
  message?: string;
  dueAt?: Date;
  status: "draft" | "sent" | "opened" | "submitted" | "cancelled" | "expired";
  formSubmissionId?: string;
};

export type ReviewRequestEvent = {
  id: string;
  reviewRequestId: string;
  eventType: "created" | "sent" | "opened" | "submitted" | "cancelled" | "expired";
  actorUserId?: string;
  eventAt: Date;
  metadata: Record<string, unknown>;
};

export type SupervisionMeeting = {
  id: string;
  portfolioId: string;
  placementId?: string;
  supervisorUserId: string;
  meetingType: "induction" | "regular" | "end_of_post" | "concern" | "career" | "pastoral";
  scheduledAt?: Date;
  occurredAt?: Date;
  location?: string;
  status: "scheduled" | "completed" | "cancelled" | "missed";
  summary?: string;
  agreedActions?: string;
  activityId?: string;
  activity?: Activity;
  metadata: Record<string, unknown>;
};

export type SupervisionMeetingAttendee = {
  id: string;
  supervisionMeetingId: string;
  userId: string;
  attendeeRole: "trainee" | "supervisor" | "observer";
  attendanceStatus: "expected" | "attended" | "apologised" | "missed";
  metadata: Record<string, unknown>;
};

export type SupervisionAction = {
  id: string;
  supervisionMeetingId: string;
  title: string;
  description?: string;
  assignedToUserId?: string;
  dueDate?: string;
  status: "open" | "in_progress" | "completed" | "cancelled";
  linkedPdpItemId?: string;
  metadata: Record<string, unknown>;
};

export type SupervisorReport = {
  id: string;
  portfolioId: string;
  placementId?: string;
  reviewPeriodId?: string;
  reportType:
    | "clinical_supervisor_report"
    | "educational_supervisor_report"
    | "psychiatric_supervision_report";
  supervisorUserId: string;
  formSubmissionId: string;
  status: "draft" | "submitted" | "signed" | "released";
  submittedAt?: Date;
  activity: Activity;
  pdpSummary?: PdpReviewSummary;
};
