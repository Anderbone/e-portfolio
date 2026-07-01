import { createPool } from "@eportfolio/db";
import type { Activity } from "../../evidence/types/index.js";
import type {
  ReviewRequest,
  ReviewRequestEvent,
  SupervisionAction,
  SupervisionMeeting,
  SupervisionMeetingAttendee,
  SupervisorRelationship,
  SupervisorRelationshipEvent,
  SupervisorReport
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
};

export const demoSupervisionIds = {
  formTemplateVersionId: "10000000-0000-0000-0000-00000000000c",
} as const;

export function createSupervisionRepo(input: {
  reviewRequests: ReviewRequest[];
  reviewRequestEvents?: ReviewRequestEvent[];
  supervisionMeetings?: SupervisionMeeting[];
  supervisionMeetingAttendees?: SupervisionMeetingAttendee[];
  supervisionActions?: SupervisionAction[];
  supervisorRelationships?: SupervisorRelationship[];
  supervisorRelationshipEvents?: SupervisorRelationshipEvent[];
  supervisorReports: SupervisorReport[];
  activities: Activity[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listReviewRequests(portfolioId: string) {
      if (pool) {
        const requests = await ignoreDbErrors(() =>
          selectReviewRequests(pool, portfolioId),
        );
        if (requests) {
          return mergeReviewRequests(
            requests,
            input.reviewRequests.filter(
              (request) => request.portfolioId === portfolioId,
            ),
          );
        }
      }

      return input.reviewRequests.filter(
        (request) => request.portfolioId === portfolioId,
      );
    },
    async listReviewRequestEvents(reviewRequestId: string) {
      if (pool) {
        const events = await ignoreDbErrors(() =>
          selectReviewRequestEvents(pool, reviewRequestId),
        );
        if (events) return events;
      }

      return (input.reviewRequestEvents ?? [])
        .filter((event) => event.reviewRequestId === reviewRequestId)
        .sort((left, right) => left.eventAt.getTime() - right.eventAt.getTime());
    },
    async listSupervisorReports(portfolioId: string) {
      if (pool) {
        const reports = await ignoreDbErrors(() =>
          selectSupervisorReports(pool, portfolioId),
        );
        if (reports) {
          return mergeSupervisorReports(
            reports,
            input.supervisorReports.filter(
              (report) => report.portfolioId === portfolioId,
            ),
          );
        }
      }

      return input.supervisorReports.filter(
        (report) => report.portfolioId === portfolioId,
      );
    },
    async listSupervisionMeetings(portfolioId: string) {
      if (pool) {
        const meetings = await ignoreDbErrors(() =>
          selectSupervisionMeetings(pool, portfolioId),
        );
        if (meetings) return meetings;
      }

      return (input.supervisionMeetings ?? []).filter(
        (meeting) => meeting.portfolioId === portfolioId,
      );
    },
    async listSupervisionMeetingAttendees(supervisionMeetingId: string) {
      if (pool) {
        const attendees = await ignoreDbErrors(() =>
          selectSupervisionMeetingAttendees(pool, supervisionMeetingId),
        );
        if (attendees) return attendees;
      }

      return (input.supervisionMeetingAttendees ?? [])
        .filter((attendee) => attendee.supervisionMeetingId === supervisionMeetingId)
        .sort((left, right) =>
          left.attendeeRole.localeCompare(right.attendeeRole) ||
          left.userId.localeCompare(right.userId),
        );
    },
    async listSupervisionActions(supervisionMeetingId: string) {
      if (pool) {
        const actions = await ignoreDbErrors(() =>
          selectSupervisionActions(pool, supervisionMeetingId),
        );
        if (actions) return actions;
      }

      return (input.supervisionActions ?? [])
        .filter((action) => action.supervisionMeetingId === supervisionMeetingId)
        .sort((left, right) => left.title.localeCompare(right.title));
    },
    async listSupervisorRelationships(portfolioId: string) {
      if (pool) {
        const relationships = await ignoreDbErrors(() =>
          selectSupervisorRelationships(pool, portfolioId),
        );
        if (relationships) return relationships;
      }

      return (input.supervisorRelationships ?? []).filter(
        (relationship) => relationship.portfolioId === portfolioId,
      );
    },
    async listSupervisorRelationshipEvents(portfolioId: string) {
      if (pool) {
        const events = await ignoreDbErrors(() =>
          selectSupervisorRelationshipEvents(pool, portfolioId),
        );
        if (events) return events;
      }

      const relationshipIds = new Set(
        (input.supervisorRelationships ?? [])
          .filter((relationship) => relationship.portfolioId === portfolioId)
          .map((relationship) => relationship.id),
      );
      return (input.supervisorRelationshipEvents ?? []).filter((event) =>
        relationshipIds.has(event.supervisorRelationshipId),
      );
    },
    async saveSupervisorRelationship(relationship: SupervisorRelationship) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertSupervisorRelationship(pool, relationship),
        );
        if (saved) return relationship;
      }

      const relationships = input.supervisorRelationships ?? [];
      const currentIndex = relationships.findIndex(
        (current) => current.id === relationship.id,
      );
      if (currentIndex === -1) relationships.push(relationship);
      else relationships[currentIndex] = relationship;
      return relationship;
    },
    async saveSupervisorRelationshipEvent(event: SupervisorRelationshipEvent) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertSupervisorRelationshipEvent(pool, event),
        );
        if (saved) return event;
      }

      const events = input.supervisorRelationshipEvents ?? [];
      const currentIndex = events.findIndex((current) => current.id === event.id);
      if (currentIndex === -1) events.push(event);
      else events[currentIndex] = event;
      return event;
    },
    async saveReviewRequest(request: ReviewRequest) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertReviewRequest(pool, request),
        );
        if (saved) {
          upsertReviewRequestMemory(input.reviewRequests, request);
          return request;
        }
      }

      upsertReviewRequestMemory(input.reviewRequests, request);
      return request;
    },
    async saveReviewRequestEvent(event: ReviewRequestEvent) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertReviewRequestEvent(pool, event),
        );
        if (saved) {
          upsertReviewRequestEventMemory(input.reviewRequestEvents, event);
          return event;
        }
      }

      upsertReviewRequestEventMemory(input.reviewRequestEvents, event);
      return event;
    },
    async saveSupervisionMeeting(meeting: SupervisionMeeting) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertSupervisionMeeting(pool, meeting),
        );
        if (saved) {
          upsertSupervisionMeetingMemory(input.supervisionMeetings, meeting);
          if (meeting.activity) upsertActivityMemory(input.activities, meeting.activity);
          return meeting;
        }
      }

      upsertSupervisionMeetingMemory(input.supervisionMeetings, meeting);
      if (meeting.activity) upsertActivityMemory(input.activities, meeting.activity);
      return meeting;
    },
    async saveSupervisionMeetingAttendee(attendee: SupervisionMeetingAttendee) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertSupervisionMeetingAttendee(pool, attendee),
        );
        if (saved) {
          upsertSupervisionMeetingAttendeeMemory(input.supervisionMeetingAttendees, attendee);
          return attendee;
        }
      }

      upsertSupervisionMeetingAttendeeMemory(input.supervisionMeetingAttendees, attendee);
      return attendee;
    },
    async saveSupervisionAction(action: SupervisionAction) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertSupervisionAction(pool, action),
        );
        if (saved) {
          upsertSupervisionActionMemory(input.supervisionActions, action);
          return action;
        }
      }

      upsertSupervisionActionMemory(input.supervisionActions, action);
      return action;
    },
    async saveSupervisorReport(report: SupervisorReport) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertSupervisorReport(pool, report),
        );
        if (saved) {
          upsertSupervisorReportMemory(input.supervisorReports, report);
          upsertActivityMemory(input.activities, report.activity);
          return report;
        }
      }

      upsertSupervisorReportMemory(input.supervisorReports, report);
      upsertActivityMemory(input.activities, report.activity);
      return report;
    },
  };
}

async function selectSupervisorRelationships(
  pool: QueryPool,
  portfolioId: string,
) {
  const result = await pool.query<SupervisorRelationshipRow>(
    `
      select id, portfolio_id, trainee_user_id, supervisor_user_id,
             supervisor_role, placement_id, starts_on, ends_on,
             nominated_by_user_id, accepted_at, ended_at, ended_by_user_id,
             status
      from supervisor_relationships
      where portfolio_id = $1
      order by starts_on desc nulls last, created_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(supervisorRelationshipFromRow);
}

async function selectSupervisorRelationshipEvents(
  pool: QueryPool,
  portfolioId: string,
) {
  const result = await pool.query<SupervisorRelationshipEventRow>(
    `
      select e.id, e.supervisor_relationship_id, e.event_type,
             e.actor_user_id, e.event_at, e.notes
      from supervisor_relationship_events e
      join supervisor_relationships r on r.id = e.supervisor_relationship_id
      where r.portfolio_id = $1
      order by e.event_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(supervisorRelationshipEventFromRow);
}

async function insertSupervisorRelationship(
  pool: QueryPool,
  relationship: SupervisorRelationship,
) {
  await pool.query(
    `
      insert into supervisor_relationships (
        id, portfolio_id, trainee_user_id, supervisor_user_id, supervisor_role,
        placement_id, starts_on, ends_on, nominated_by_user_id, accepted_at,
        ended_at, ended_by_user_id, status
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      on conflict (id) do update set
        supervisor_role = excluded.supervisor_role,
        starts_on = excluded.starts_on,
        ends_on = excluded.ends_on,
        accepted_at = excluded.accepted_at,
        ended_at = excluded.ended_at,
        ended_by_user_id = excluded.ended_by_user_id,
        status = excluded.status,
        updated_at = now()
    `,
    [
      relationship.id,
      relationship.portfolioId,
      relationship.traineeUserId,
      relationship.supervisorUserId,
      relationship.supervisorRole,
      relationship.placementId ?? null,
      relationship.startsOn ?? null,
      relationship.endsOn ?? null,
      relationship.nominatedByUserId ?? null,
      relationship.acceptedAt ?? null,
      relationship.endedAt ?? null,
      relationship.endedByUserId ?? null,
      relationship.status,
    ],
  );
  return true;
}

async function insertSupervisorRelationshipEvent(
  pool: QueryPool,
  event: SupervisorRelationshipEvent,
) {
  await pool.query(
    `
      insert into supervisor_relationship_events (
        id, supervisor_relationship_id, event_type, actor_user_id, event_at, notes
      )
      values ($1, $2, $3, $4, $5, $6)
      on conflict (id) do update set
        event_type = excluded.event_type,
        actor_user_id = excluded.actor_user_id,
        event_at = excluded.event_at,
        notes = excluded.notes,
        updated_at = now()
    `,
    [
      event.id,
      event.supervisorRelationshipId,
      event.eventType,
      event.actorUserId ?? null,
      event.eventAt,
      event.notes ?? null,
    ],
  );
  return true;
}

async function selectReviewRequests(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<ReviewRequestRow>(
    `
      select id, portfolio_id, review_type, requested_by_user_id,
             reviewer_user_id, reviewer_email, placement_id, review_period_id,
             message, due_at, status, form_submission_id
      from review_requests
      where portfolio_id = $1
      order by created_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(reviewRequestFromRow);
}

async function selectReviewRequestEvents(
  pool: QueryPool,
  reviewRequestId: string,
) {
  const result = await pool.query<ReviewRequestEventRow>(
    `
      select id, review_request_id, event_type, actor_user_id, event_at,
             metadata_jsonb
      from review_request_events
      where review_request_id = $1 and deleted_at is null
      order by event_at, created_at
    `,
    [reviewRequestId],
  );

  return result.rows.map(reviewRequestEventFromRow);
}

async function selectSupervisorReports(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<SupervisorReportRow>(
    `
      select r.id, r.portfolio_id, r.report_type, r.supervisor_user_id,
             r.placement_id, r.review_period_id, r.form_submission_id,
             r.status, r.submitted_at,
             a.id as activity_id, a.tenant_id, a.creator_user_id, a.owner_user_id,
             a.activity_type, a.title, a.summary, a.body_jsonb, a.visibility,
             a.submission_status, a.metadata_jsonb
      from supervisor_reports r
      join form_submissions f on f.id = r.form_submission_id
      join activities a on a.id = f.activity_id
      where r.portfolio_id = $1
      order by r.submitted_at desc nulls last
    `,
    [portfolioId],
  );

  return result.rows.map(supervisorReportFromRow);
}

async function selectSupervisionMeetings(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<SupervisionMeetingRow>(
    `
      select id, portfolio_id, placement_id, supervisor_user_id, meeting_type,
             scheduled_at, occurred_at, location, status, summary,
             agreed_actions, activity_id, metadata_jsonb
      from supervision_meetings
      where portfolio_id = $1 and deleted_at is null
      order by coalesce(occurred_at, scheduled_at) desc nulls last, created_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(supervisionMeetingFromRow);
}

async function selectSupervisionMeetingAttendees(
  pool: QueryPool,
  supervisionMeetingId: string,
) {
  const result = await pool.query<SupervisionMeetingAttendeeRow>(
    `
      select id, supervision_meeting_id, user_id, attendee_role,
             attendance_status, metadata_jsonb
      from supervision_meeting_attendees
      where supervision_meeting_id = $1 and deleted_at is null
      order by attendee_role, user_id
    `,
    [supervisionMeetingId],
  );

  return result.rows.map(supervisionMeetingAttendeeFromRow);
}

async function selectSupervisionActions(
  pool: QueryPool,
  supervisionMeetingId: string,
) {
  const result = await pool.query<SupervisionActionRow>(
    `
      select id, supervision_meeting_id, title, description,
             assigned_to_user_id, due_date, status, linked_pdp_item_id,
             metadata_jsonb
      from supervision_actions
      where supervision_meeting_id = $1 and deleted_at is null
      order by due_date nulls last, title
    `,
    [supervisionMeetingId],
  );

  return result.rows.map(supervisionActionFromRow);
}

async function insertReviewRequest(pool: QueryPool, request: ReviewRequest) {
  await pool.query(
    `
      insert into review_requests (
        id, portfolio_id, review_type, requested_by_user_id,
        reviewer_user_id, reviewer_email, placement_id, review_period_id,
        message, due_at, status, form_submission_id
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      on conflict (id) do update set status = excluded.status, updated_at = now()
    `,
    [
      request.id,
      request.portfolioId,
      request.reviewType,
      request.requestedByUserId,
      request.reviewerUserId ?? null,
      request.reviewerEmail ?? null,
      request.placementId ?? null,
      request.reviewPeriodId ?? null,
      request.message ?? null,
      request.dueAt ?? null,
      request.status,
      request.formSubmissionId ?? null,
    ],
  );
  await pool.query(
    `
      insert into review_request_events (review_request_id, event_type, actor_user_id)
      values ($1, 'sent', $2)
    `,
    [request.id, request.requestedByUserId],
  );
  return true;
}

async function insertReviewRequestEvent(
  pool: QueryPool,
  event: ReviewRequestEvent,
) {
  await pool.query(
    `
      insert into review_request_events (
        id, review_request_id, event_type, actor_user_id, event_at,
        metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6::jsonb)
      on conflict (id) do update set
        event_type = excluded.event_type,
        actor_user_id = excluded.actor_user_id,
        event_at = excluded.event_at,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now(),
        deleted_at = null
    `,
    [
      event.id,
      event.reviewRequestId,
      event.eventType,
      event.actorUserId ?? null,
      event.eventAt,
      event.metadata,
    ],
  );
  return true;
}

async function insertSupervisionMeeting(
  pool: QueryPool,
  meeting: SupervisionMeeting,
) {
  await pool.query("begin");
  try {
    if (meeting.activity) {
      await pool.query(
        `
          insert into activities (
            id, tenant_id, portfolio_id, creator_user_id, owner_user_id, activity_type,
            title, summary, body_jsonb, visibility, submission_status, metadata_jsonb
          )
          values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          on conflict (id) do nothing
        `,
        [
          meeting.activity.id,
          meeting.activity.tenantId,
          meeting.activity.portfolioId,
          meeting.activity.creatorUserId,
          meeting.activity.ownerUserId,
          meeting.activity.activityType,
          meeting.activity.title,
          meeting.activity.summary ?? null,
          meeting.activity.body,
          meeting.activity.visibility,
          meeting.activity.submissionStatus,
          {
            tagIds: meeting.activity.tagIds,
            fileIds: meeting.activity.fileIds,
            curriculumNodeIds: meeting.activity.curriculumNodeIds,
          },
        ],
      );
    }
    await pool.query(
      `
        insert into supervision_meetings (
          id, portfolio_id, placement_id, supervisor_user_id, meeting_type,
          scheduled_at, occurred_at, location, status, summary, agreed_actions,
          activity_id, metadata_jsonb
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13::jsonb)
        on conflict (id) do update set
          placement_id = excluded.placement_id,
          supervisor_user_id = excluded.supervisor_user_id,
          meeting_type = excluded.meeting_type,
          scheduled_at = excluded.scheduled_at,
          occurred_at = excluded.occurred_at,
          location = excluded.location,
          status = excluded.status,
          summary = excluded.summary,
          agreed_actions = excluded.agreed_actions,
          activity_id = excluded.activity_id,
          metadata_jsonb = excluded.metadata_jsonb,
          updated_at = now(),
          deleted_at = null
      `,
      [
        meeting.id,
        meeting.portfolioId,
        meeting.placementId ?? null,
        meeting.supervisorUserId,
        meeting.meetingType,
        meeting.scheduledAt ?? null,
        meeting.occurredAt ?? null,
        meeting.location ?? null,
        meeting.status,
        meeting.summary ?? null,
        meeting.agreedActions ?? null,
        meeting.activityId ?? meeting.activity?.id ?? null,
        meeting.metadata,
      ],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function insertSupervisionMeetingAttendee(
  pool: QueryPool,
  attendee: SupervisionMeetingAttendee,
) {
  await pool.query(
    `
      insert into supervision_meeting_attendees (
        id, supervision_meeting_id, user_id, attendee_role,
        attendance_status, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6::jsonb)
      on conflict (supervision_meeting_id, user_id) do update set
        attendee_role = excluded.attendee_role,
        attendance_status = excluded.attendance_status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now(),
        deleted_at = null
    `,
    [
      attendee.id,
      attendee.supervisionMeetingId,
      attendee.userId,
      attendee.attendeeRole,
      attendee.attendanceStatus,
      attendee.metadata,
    ],
  );
  return true;
}

async function insertSupervisionAction(
  pool: QueryPool,
  action: SupervisionAction,
) {
  await pool.query(
    `
      insert into supervision_actions (
        id, supervision_meeting_id, title, description, assigned_to_user_id,
        due_date, status, linked_pdp_item_id, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)
      on conflict (id) do update set
        title = excluded.title,
        description = excluded.description,
        assigned_to_user_id = excluded.assigned_to_user_id,
        due_date = excluded.due_date,
        status = excluded.status,
        linked_pdp_item_id = excluded.linked_pdp_item_id,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now(),
        deleted_at = null
    `,
    [
      action.id,
      action.supervisionMeetingId,
      action.title,
      action.description ?? null,
      action.assignedToUserId ?? null,
      action.dueDate ?? null,
      action.status,
      action.linkedPdpItemId ?? null,
      action.metadata,
    ],
  );
  return true;
}

async function insertSupervisorReport(
  pool: QueryPool,
  report: SupervisorReport,
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into activities (
          id, tenant_id, portfolio_id, creator_user_id, owner_user_id, activity_type,
          title, summary, body_jsonb, visibility, submission_status, metadata_jsonb
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        on conflict (id) do nothing
      `,
      [
        report.activity.id,
        report.activity.tenantId,
        report.activity.portfolioId,
        report.activity.creatorUserId,
        report.activity.ownerUserId,
        report.activity.activityType,
        report.activity.title,
        report.activity.summary ?? null,
        report.activity.body,
        report.activity.visibility,
        report.activity.submissionStatus,
        {
          tagIds: report.activity.tagIds,
          fileIds: report.activity.fileIds,
          curriculumNodeIds: report.activity.curriculumNodeIds,
          pdpSummary: report.pdpSummary,
        },
      ],
    );
    await pool.query(
      `
        insert into form_submissions (
          id, tenant_id, form_template_version_id, portfolio_id, subject_user_id,
          completed_by_user_id, activity_id, status, submitted_at, locked_at, locked_by_user_id
        )
        values ($1, $2, $3, $4, $5, $6, $7, 'locked', $8, $8, $6)
        on conflict (id) do nothing
      `,
      [
        report.formSubmissionId,
        report.activity.tenantId,
        demoSupervisionIds.formTemplateVersionId,
        report.portfolioId,
        report.activity.ownerUserId,
        report.supervisorUserId,
        report.activity.id,
        report.submittedAt ?? new Date(),
      ],
    );
    await pool.query(
      `
        insert into supervisor_reports (
          id, portfolio_id, placement_id, review_period_id, report_type,
          supervisor_user_id, form_submission_id, status, submitted_at
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        on conflict (id) do update set
          placement_id = excluded.placement_id,
          review_period_id = excluded.review_period_id,
          status = excluded.status,
          updated_at = now()
      `,
      [
        report.id,
        report.portfolioId,
        report.placementId ?? null,
        report.reviewPeriodId ?? null,
        report.reportType,
        report.supervisorUserId,
        report.formSubmissionId,
        report.status,
        report.submittedAt ?? null,
      ],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function ignoreDbErrors<T>(operation: () => Promise<T>) {
  try {
    return await operation();
  } catch {
    return undefined;
  }
}

type ReviewRequestRow = {
  id: string;
  portfolio_id: string;
  review_type: ReviewRequest["reviewType"];
  requested_by_user_id: string;
  reviewer_user_id: string | null;
  reviewer_email: string | null;
  placement_id: string | null;
  review_period_id: string | null;
  message: string | null;
  due_at: Date | string | null;
  status: ReviewRequest["status"];
  form_submission_id: string | null;
};

type ReviewRequestEventRow = {
  id: string;
  review_request_id: string;
  event_type: string;
  actor_user_id: string | null;
  event_at: Date | string;
  metadata_jsonb: Record<string, unknown> | null;
};

type SupervisorRelationshipRow = {
  id: string;
  portfolio_id: string;
  trainee_user_id: string;
  supervisor_user_id: string;
  supervisor_role: SupervisorRelationship["supervisorRole"];
  placement_id: string | null;
  starts_on: Date | string | null;
  ends_on: Date | string | null;
  nominated_by_user_id: string | null;
  accepted_at: Date | string | null;
  ended_at: Date | string | null;
  ended_by_user_id: string | null;
  status: SupervisorRelationship["status"];
};

type SupervisorRelationshipEventRow = {
  id: string;
  supervisor_relationship_id: string;
  event_type: SupervisorRelationshipEvent["eventType"];
  actor_user_id: string | null;
  event_at: Date | string;
  notes: string | null;
};

type SupervisorReportRow = {
  id: string;
  portfolio_id: string;
  placement_id: string | null;
  review_period_id: string | null;
  report_type: SupervisorReport["reportType"];
  supervisor_user_id: string;
  form_submission_id: string;
  status: SupervisorReport["status"];
  submitted_at: Date | string | null;
  activity_id: string;
  tenant_id: string;
  creator_user_id: string;
  owner_user_id: string;
  activity_type: string;
  title: string;
  summary: string | null;
  body_jsonb: Record<string, unknown>;
  visibility: Activity["visibility"];
  submission_status: Activity["submissionStatus"];
  metadata_jsonb: Record<string, unknown> | null;
};

type SupervisionMeetingRow = {
  id: string;
  portfolio_id: string;
  placement_id: string | null;
  supervisor_user_id: string;
  meeting_type: string;
  scheduled_at: Date | string | null;
  occurred_at: Date | string | null;
  location: string | null;
  status: string;
  summary: string | null;
  agreed_actions: string | null;
  activity_id: string | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type SupervisionMeetingAttendeeRow = {
  id: string;
  supervision_meeting_id: string;
  user_id: string;
  attendee_role: string;
  attendance_status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type SupervisionActionRow = {
  id: string;
  supervision_meeting_id: string;
  title: string;
  description: string | null;
  assigned_to_user_id: string | null;
  due_date: Date | string | null;
  status: string;
  linked_pdp_item_id: string | null;
  metadata_jsonb: Record<string, unknown> | null;
};

function reviewRequestFromRow(row: ReviewRequestRow): ReviewRequest {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    reviewType: row.review_type,
    requestedByUserId: row.requested_by_user_id,
    reviewerUserId: row.reviewer_user_id ?? undefined,
    reviewerEmail: row.reviewer_email ?? undefined,
    placementId: row.placement_id ?? undefined,
    reviewPeriodId: row.review_period_id ?? undefined,
    message: row.message ?? undefined,
    dueAt: row.due_at ? new Date(row.due_at) : undefined,
    status: row.status,
    formSubmissionId: row.form_submission_id ?? undefined,
  };
}

function reviewRequestEventFromRow(row: ReviewRequestEventRow): ReviewRequestEvent {
  return {
    id: row.id,
    reviewRequestId: row.review_request_id,
    eventType: reviewRequestEventType(row.event_type),
    actorUserId: row.actor_user_id ?? undefined,
    eventAt: row.event_at instanceof Date ? row.event_at : new Date(row.event_at),
    metadata: row.metadata_jsonb ?? {},
  };
}

function reviewRequestEventType(eventType: string): ReviewRequestEvent["eventType"] {
  return ["created", "sent", "opened", "submitted", "cancelled", "expired"].includes(
    eventType,
  )
    ? (eventType as ReviewRequestEvent["eventType"])
    : "created";
}

function supervisorRelationshipFromRow(
  row: SupervisorRelationshipRow,
): SupervisorRelationship {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    traineeUserId: row.trainee_user_id,
    supervisorUserId: row.supervisor_user_id,
    supervisorRole: row.supervisor_role,
    placementId: row.placement_id ?? undefined,
    startsOn: dateOnly(row.starts_on),
    endsOn: dateOnly(row.ends_on),
    nominatedByUserId: row.nominated_by_user_id ?? undefined,
    acceptedAt: dateTime(row.accepted_at),
    endedAt: dateTime(row.ended_at),
    endedByUserId: row.ended_by_user_id ?? undefined,
    status: row.status,
  };
}

function supervisorRelationshipEventFromRow(
  row: SupervisorRelationshipEventRow,
): SupervisorRelationshipEvent {
  return {
    id: row.id,
    supervisorRelationshipId: row.supervisor_relationship_id,
    eventType: row.event_type,
    actorUserId: row.actor_user_id ?? undefined,
    eventAt: dateTime(row.event_at) ?? new Date().toISOString(),
    notes: row.notes ?? undefined,
  };
}

function supervisorReportFromRow(row: SupervisorReportRow): SupervisorReport {
  const metadata = row.metadata_jsonb ?? {};

  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    placementId: row.placement_id ?? undefined,
    reviewPeriodId: row.review_period_id ?? undefined,
    reportType: row.report_type,
    supervisorUserId: row.supervisor_user_id,
    formSubmissionId: row.form_submission_id,
    status: row.status,
    submittedAt: row.submitted_at ? new Date(row.submitted_at) : undefined,
    activity: {
      id: row.activity_id,
      tenantId: row.tenant_id,
      portfolioId: row.portfolio_id,
      creatorUserId: row.creator_user_id,
      ownerUserId: row.owner_user_id,
      activityType: row.activity_type,
      title: row.title,
      summary: row.summary ?? undefined,
      body: row.body_jsonb,
      visibility: row.visibility,
      submissionStatus: row.submission_status,
      redactionStatus: "not_checked",
      tagIds: stringArray(metadata.tagIds),
      fileIds: stringArray(metadata.fileIds),
      curriculumNodeIds: stringArray(metadata.curriculumNodeIds),
    },
    pdpSummary: pdpReviewSummary(metadata.pdpSummary),
  };
}

function supervisionMeetingFromRow(row: SupervisionMeetingRow): SupervisionMeeting {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    placementId: row.placement_id ?? undefined,
    supervisorUserId: row.supervisor_user_id,
    meetingType: supervisionMeetingType(row.meeting_type),
    scheduledAt: row.scheduled_at ? new Date(row.scheduled_at) : undefined,
    occurredAt: row.occurred_at ? new Date(row.occurred_at) : undefined,
    location: row.location ?? undefined,
    status: supervisionMeetingStatus(row.status),
    summary: row.summary ?? undefined,
    agreedActions: row.agreed_actions ?? undefined,
    activityId: row.activity_id ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function supervisionMeetingAttendeeFromRow(
  row: SupervisionMeetingAttendeeRow,
): SupervisionMeetingAttendee {
  return {
    id: row.id,
    supervisionMeetingId: row.supervision_meeting_id,
    userId: row.user_id,
    attendeeRole: supervisionMeetingAttendeeRole(row.attendee_role),
    attendanceStatus: supervisionMeetingAttendanceStatus(row.attendance_status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function supervisionActionFromRow(row: SupervisionActionRow): SupervisionAction {
  return {
    id: row.id,
    supervisionMeetingId: row.supervision_meeting_id,
    title: row.title,
    description: row.description ?? undefined,
    assignedToUserId: row.assigned_to_user_id ?? undefined,
    dueDate: dateOnly(row.due_date),
    status: supervisionActionStatus(row.status),
    linkedPdpItemId: row.linked_pdp_item_id ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function supervisionMeetingType(
  meetingType: string,
): SupervisionMeeting["meetingType"] {
  return ["induction", "regular", "end_of_post", "concern", "career", "pastoral"].includes(
    meetingType,
  )
    ? (meetingType as SupervisionMeeting["meetingType"])
    : "regular";
}

function supervisionMeetingStatus(status: string): SupervisionMeeting["status"] {
  return ["scheduled", "completed", "cancelled", "missed"].includes(status)
    ? (status as SupervisionMeeting["status"])
    : "scheduled";
}

function supervisionMeetingAttendeeRole(
  role: string,
): SupervisionMeetingAttendee["attendeeRole"] {
  return ["trainee", "supervisor", "observer"].includes(role)
    ? (role as SupervisionMeetingAttendee["attendeeRole"])
    : "observer";
}

function supervisionMeetingAttendanceStatus(
  status: string,
): SupervisionMeetingAttendee["attendanceStatus"] {
  return ["expected", "attended", "apologised", "missed"].includes(status)
    ? (status as SupervisionMeetingAttendee["attendanceStatus"])
    : "expected";
}

function supervisionActionStatus(status: string): SupervisionAction["status"] {
  return ["open", "in_progress", "completed", "cancelled"].includes(status)
    ? (status as SupervisionAction["status"])
    : "open";
}

function stringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function dateOnly(value: Date | string | null) {
  if (!value) return undefined;
  return value instanceof Date
    ? value.toISOString().slice(0, 10)
    : value.slice(0, 10);
}

function dateTime(value: Date | string | null) {
  if (!value) return undefined;
  return value instanceof Date ? value.toISOString() : value;
}

function pdpReviewSummary(value: unknown): SupervisorReport["pdpSummary"] {
  if (!value || typeof value !== "object") return undefined;
  const summary = value as SupervisorReport["pdpSummary"];
  if (
    typeof summary?.generatedAt === "string" &&
    Array.isArray(summary.items)
  ) {
    return summary;
  }
  return undefined;
}

function upsertReviewRequestMemory(
  requests: ReviewRequest[],
  request: ReviewRequest,
) {
  const index = requests.findIndex((item) => item.id === request.id);
  if (index === -1) requests.unshift(request);
  else requests[index] = request;
}

function upsertReviewRequestEventMemory(
  events: ReviewRequestEvent[] | undefined,
  event: ReviewRequestEvent,
) {
  if (!events) return;
  const index = events.findIndex((item) => item.id === event.id);
  if (index === -1) events.push(event);
  else events[index] = event;
}

function upsertSupervisionMeetingMemory(
  meetings: SupervisionMeeting[] | undefined,
  meeting: SupervisionMeeting,
) {
  if (!meetings) return;
  const index = meetings.findIndex((item) => item.id === meeting.id);
  if (index === -1) meetings.unshift(meeting);
  else meetings[index] = meeting;
}

function upsertSupervisionMeetingAttendeeMemory(
  attendees: SupervisionMeetingAttendee[] | undefined,
  attendee: SupervisionMeetingAttendee,
) {
  if (!attendees) return;
  const index = attendees.findIndex(
    (item) =>
      item.supervisionMeetingId === attendee.supervisionMeetingId &&
      item.userId === attendee.userId,
  );
  if (index === -1) attendees.push(attendee);
  else attendees[index] = attendee;
}

function upsertSupervisionActionMemory(
  actions: SupervisionAction[] | undefined,
  action: SupervisionAction,
) {
  if (!actions) return;
  const index = actions.findIndex((item) => item.id === action.id);
  if (index === -1) actions.push(action);
  else actions[index] = action;
}

function upsertActivityMemory(activities: Activity[], activity: Activity) {
  const index = activities.findIndex((item) => item.id === activity.id);
  if (index === -1) activities.unshift(activity);
  else activities[index] = activity;
}

function upsertSupervisorReportMemory(
  reports: SupervisorReport[],
  report: SupervisorReport,
) {
  const index = reports.findIndex((item) => item.id === report.id);
  if (index === -1) reports.push(report);
  else reports[index] = report;
}

function mergeReviewRequests(
  primary: ReviewRequest[],
  fallback: ReviewRequest[],
) {
  const merged = [...primary];
  const ids = new Set(primary.map((request) => request.id));
  for (const request of fallback) {
    if (!ids.has(request.id)) {
      merged.unshift(request);
    }
  }
  return merged;
}

function mergeSupervisorReports(
  primary: SupervisorReport[],
  fallback: SupervisorReport[],
) {
  const merged = [...primary];
  const ids = new Set(primary.map((report) => report.id));
  for (const report of fallback) {
    if (!ids.has(report.id)) {
      merged.unshift(report);
    }
  }
  return merged;
}
