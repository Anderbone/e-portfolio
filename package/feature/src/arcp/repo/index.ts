import { createHash, randomUUID } from "node:crypto";
import { createPool } from "@eportfolio/db";
import type { Activity, PdpReviewSummary } from "../../evidence/types/index.js";
import type {
  ArcpAccessWindow,
  ArcpAcknowledgement,
  ArcpActionItem,
  ArcpAppeal,
  ArcpEvent,
  ArcpEvidencePackage,
  ArcpEvidencePackageSummary,
  ArcpOutcome,
  ArcpOutcomeFormSummary,
  ArcpPanel,
  ArcpPanelMember,
  ArcpPreparationCheck,
  ArcpReleaseEvent,
  ArcpReviewerAssignment,
  ArcpReviewerNote,
  ArcpSignoff,
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
};

export const demoArcpIds = {
  formTemplateVersionId: "10000000-0000-0000-0000-000000000010",
} as const;

function createFrozenEvidencePackage(input: {
  event: ArcpEvent;
  includedActivityIds: string[];
  pdpSummary?: PdpReviewSummary;
}): ArcpEvidencePackage {
  return {
    id: randomUUID(),
    arcpEventId: input.event.id,
    generatedAt: new Date().toISOString(),
    generatedByUserId: "reviewer_1",
    includedFolderIds: [],
    includedReviewIds: [],
    includedActivityIds: input.includedActivityIds,
    packageStatus: "frozen",
    pdpSummary: input.pdpSummary,
  };
}

export function createArcpRepo(input: {
  events: ArcpEvent[];
  panels?: ArcpPanel[];
  panelMembers?: ArcpPanelMember[];
  packages: ArcpEvidencePackage[];
  outcomes: ArcpOutcome[];
  signoffs?: ArcpSignoff[];
  releaseEvents?: ArcpReleaseEvent[];
  reviewerNotes: ArcpReviewerNote[];
  appeals: ArcpAppeal[];
  actionItems: ArcpActionItem[];
  reviewerAssignments: ArcpReviewerAssignment[];
  accessWindows: ArcpAccessWindow[];
  preparationChecks: ArcpPreparationCheck[];
  activities: Activity[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listEvents(portfolioId: string) {
      if (pool) {
        const events = await ignoreDbErrors(() =>
          selectEvents(pool, portfolioId),
        );
        if (events) return events;
      }

      return input.events.filter((event) => event.portfolio.id === portfolioId);
    },
    async saveEvent(event: ArcpEvent) {
      if (pool) {
        const saved = await ignoreDbErrors(async () => {
          await insertArcpEvent(pool, event);
          return true;
        });
        if (saved) {
          upsertEvent(input.events, event);
          return event;
        }
      }

      upsertEvent(input.events, event);
      return event;
    },
    async listPanels(programmeId?: string) {
      if (pool) {
        const panels = await ignoreDbErrors(() =>
          selectPanels(pool, programmeId),
        );
        if (panels) return panels;
      }

      return (input.panels ?? []).filter(
        (panel) => !programmeId || panel.programmeId === programmeId,
      );
    },
    async savePanel(panel: ArcpPanel) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertPanel(pool, panel));
        if (saved) {
          upsertPanel(input.panels, panel);
          return panel;
        }
      }

      upsertPanel(input.panels, panel);
      return panel;
    },
    async listPanelMembers(arcpPanelId: string) {
      if (pool) {
        const members = await ignoreDbErrors(() =>
          selectPanelMembers(pool, arcpPanelId),
        );
        if (members) return members;
      }

      return (input.panelMembers ?? []).filter(
        (member) => member.arcpPanelId === arcpPanelId,
      );
    },
    async savePanelMember(member: ArcpPanelMember) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertPanelMember(pool, member));
        if (saved) {
          upsertPanelMember(input.panelMembers, member);
          return member;
        }
      }

      upsertPanelMember(input.panelMembers, member);
      return member;
    },
    async listReviewerAssignments(portfolioId: string) {
      if (pool) {
        const assignments = await ignoreDbErrors(() =>
          selectReviewerAssignments(pool, portfolioId),
        );
        if (assignments) return assignments;
      }

      const eventIds = input.events
        .filter((event) => event.portfolio.id === portfolioId)
        .map((event) => event.id);
      return input.reviewerAssignments.filter((assignment) =>
        eventIds.includes(assignment.arcpEventId),
      );
    },
    async saveReviewerAssignment(assignment: ArcpReviewerAssignment) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertReviewerAssignment(pool, assignment),
        );
        if (saved) {
          upsertReviewerAssignment(input.reviewerAssignments, saved);
          return saved;
        }
      }

      upsertReviewerAssignment(input.reviewerAssignments, assignment);
      return assignment;
    },
    async listAccessWindows(portfolioId: string) {
      if (pool) {
        const windows = await ignoreDbErrors(() =>
          selectAccessWindows(pool, portfolioId),
        );
        if (windows) return windows;
      }

      return input.accessWindows.filter(
        (window) => window.portfolioId === portfolioId,
      );
    },
    async saveAccessWindow(window: ArcpAccessWindow) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertAccessWindow(pool, window),
        );
        if (saved) {
          upsertAccessWindow(input.accessWindows, saved);
          return saved;
        }
      }

      upsertAccessWindow(input.accessWindows, window);
      return window;
    },
    async revokeAccessWindow(window: ArcpAccessWindow) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          updateAccessWindow(pool, window),
        );
        if (saved) {
          upsertAccessWindow(input.accessWindows, saved);
          return saved;
        }
      }

      upsertAccessWindow(input.accessWindows, window);
      return window;
    },
    async listPreparationChecks(portfolioId: string) {
      if (pool) {
        const checks = await ignoreDbErrors(() =>
          selectPreparationChecks(pool, portfolioId),
        );
        if (checks) return checks;
      }

      const eventIds = input.events
        .filter((event) => event.portfolio.id === portfolioId)
        .map((event) => event.id);
      return input.preparationChecks.filter((check) =>
        eventIds.includes(check.arcpEventId),
      );
    },
    async savePreparationChecks(checks: ArcpPreparationCheck[]) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertPreparationChecks(pool, checks),
        );
        if (saved) {
          saved.forEach((check) =>
            upsertPreparationCheck(input.preparationChecks, check),
          );
          return saved;
        }
      }

      checks.forEach((check) =>
        upsertPreparationCheck(input.preparationChecks, check),
      );
      return checks;
    },
    async listOutcomeSummaries(portfolioId: string) {
      if (pool) {
        const summaries = await ignoreDbErrors(() =>
          selectOutcomeSummaries(pool, portfolioId),
        );
        if (summaries) return summaries;
      }

      return input.outcomes.flatMap((outcome) => {
        const event = input.events.find(
          (item) => item.id === outcome.arcpEventId,
        );
        if (!event || event.portfolio.id !== portfolioId) return [];

        return [summaryFromEvent(event, outcome)];
      });
    },
    async getEvidencePackage(portfolioId: string) {
      if (pool) {
        const summary = await ignoreDbErrors(() =>
          selectEvidencePackage(pool, portfolioId),
        );
        if (summary) return summary;
      }

      return latestPackageSummary(
        portfolioId,
        input.packages,
        input.events,
        input.activities,
      );
    },
    async getOutcomeForm(portfolioId: string) {
      if (pool) {
        const form = await ignoreDbErrors(() =>
          selectOutcomeForm(pool, portfolioId),
        );
        if (form) return form;
      }

      return latestOutcomeForm(
        input.events,
        input.outcomes,
        input.signoffs ?? [],
        input.releaseEvents ?? [],
        portfolioId,
      );
    },
    async getLatestEventId(portfolioId: string) {
      if (pool) {
        const eventId = await ignoreDbErrors(() =>
          selectLatestEventId(pool, portfolioId),
        );
        if (eventId) return eventId;
      }

      return latestEvent(input.events, portfolioId)?.id ?? null;
    },
    async listReviewerNotes(portfolioId: string) {
      if (pool) {
        const notes = await ignoreDbErrors(() =>
          selectReviewerNotes(pool, portfolioId),
        );
        if (notes) return notes;
      }

      const eventIds = input.events
        .filter((event) => event.portfolio.id === portfolioId)
        .map((event) => event.id);
      return input.reviewerNotes.filter((note) =>
        eventIds.includes(note.arcpEventId),
      );
    },
    async saveReviewerNote(note: ArcpReviewerNote) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertReviewerNote(pool, note),
        );
        if (saved) {
          input.reviewerNotes.unshift(note);
          return note;
        }
      }

      input.reviewerNotes.unshift(note);
      return note;
    },
    async listAppeals(portfolioId: string) {
      if (pool) {
        const appeals = await ignoreDbErrors(() =>
          selectAppeals(pool, portfolioId),
        );
        if (appeals) return appeals;
      }

      return input.appeals.filter(
        (appeal) => appeal.portfolioId === portfolioId,
      );
    },
    async saveAppeal(result: { event: ArcpEvent; appeal: ArcpAppeal }) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertAppeal(pool, result));
        if (saved) {
          upsertEvent(input.events, result.event);
          input.appeals.unshift(result.appeal);
          return result;
        }
      }

      upsertEvent(input.events, result.event);
      input.appeals.unshift(result.appeal);
      return result;
    },
    async resolveAppeal(appeal: ArcpAppeal) {
      if (pool) {
        const saved = await ignoreDbErrors(() => updateAppeal(pool, appeal));
        if (saved) {
          upsertAppeal(input.appeals, saved);
          return saved;
        }
      }

      upsertAppeal(input.appeals, appeal);
      return appeal;
    },
    async listActionItems(portfolioId: string) {
      if (pool) {
        const actionItems = await ignoreDbErrors(() =>
          selectActionItems(pool, portfolioId),
        );
        if (actionItems) return actionItems;
      }

      const eventIds = input.events
        .filter((event) => event.portfolio.id === portfolioId)
        .map((event) => event.id);
      return input.actionItems.filter((item) =>
        eventIds.includes(item.arcpEventId),
      );
    },
    async saveActionItem(actionItem: ArcpActionItem) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertActionItem(pool, actionItem),
        );
        if (saved) {
          upsertActionItem(input.actionItems, saved);
          return saved;
        }
      }

      upsertActionItem(input.actionItems, actionItem);
      return actionItem;
    },
    async completeActionItem(actionItem: ArcpActionItem) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          updateActionItem(pool, actionItem),
        );
        if (saved) {
          upsertActionItem(input.actionItems, saved);
          return saved;
        }
      }

      upsertActionItem(input.actionItems, actionItem);
      return actionItem;
    },
    async saveSubmittedOutcome(result: {
      event: ArcpEvent;
      outcome: ArcpOutcome;
      signoffFormSubmissionId: string;
      includedActivityIds: string[];
      pdpSummary?: PdpReviewSummary;
    }) {
      const evidencePackage = createFrozenEvidencePackage({
        event: result.event,
        includedActivityIds: result.includedActivityIds,
        pdpSummary: result.pdpSummary,
      });
      const resultWithPackage = { ...result, evidencePackage };

      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertSubmittedOutcome(pool, resultWithPackage),
        );
        if (saved) {
          upsertEvent(input.events, result.event);
          upsertOutcome(input.outcomes, result.outcome);
          input.packages.unshift(evidencePackage);
          return result;
        }
      }

      upsertEvent(input.events, result.event);
      upsertOutcome(input.outcomes, result.outcome);
      input.packages.unshift(evidencePackage);
      return result;
    },
    async saveSignedOutcome(result: {
      event: ArcpEvent;
      outcome: ArcpOutcome;
      signoffFormSubmissionId: string;
      signatureHash: string;
      signoff: ArcpSignoff;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          updateSignedOutcome(pool, result),
        );
        if (saved) {
          upsertEvent(input.events, result.event);
          upsertOutcome(input.outcomes, result.outcome);
          upsertSignoff(input.signoffs, result.signoff);
          return result;
        }
      }

      upsertEvent(input.events, result.event);
      upsertOutcome(input.outcomes, result.outcome);
      upsertSignoff(input.signoffs, result.signoff);
      return result;
    },
    async saveReleasedOutcome(result: {
      event: ArcpEvent;
      outcome: ArcpOutcome;
      releaseEvent: ArcpReleaseEvent;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          updateReleasedOutcome(pool, result),
        );
        if (saved) {
          upsertEvent(input.events, result.event);
          upsertOutcome(input.outcomes, result.outcome);
          upsertReleaseEvent(input.releaseEvents, result.releaseEvent);
          return result;
        }
      }

      upsertEvent(input.events, result.event);
      upsertOutcome(input.outcomes, result.outcome);
      upsertReleaseEvent(input.releaseEvents, result.releaseEvent);
      return result;
    },
    async saveAcknowledgement(result: {
      event: ArcpEvent;
      outcome: ArcpOutcome;
      acknowledgement: ArcpAcknowledgement;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertAcknowledgement(pool, result),
        );
        if (saved) {
          upsertEvent(input.events, result.event);
          upsertOutcome(input.outcomes, result.outcome);
          input.activities.unshift(result.acknowledgement.activity);
          return result;
        }
      }

      upsertEvent(input.events, result.event);
      upsertOutcome(input.outcomes, result.outcome);
      input.activities.unshift(result.acknowledgement.activity);
      return result;
    },
    async saveAcknowledgedOutcome(result: {
      event: ArcpEvent;
      outcome: ArcpOutcome;
      acknowledgement: ArcpAcknowledgement;
      signoffFormSubmissionId: string;
      signatureHash: string;
      includedActivityIds: string[];
      signoff: ArcpSignoff;
      releaseEvent: ArcpReleaseEvent;
      pdpSummary?: PdpReviewSummary;
    }) {
      const evidencePackage = createFrozenEvidencePackage({
        event: result.event,
        includedActivityIds: result.includedActivityIds,
        pdpSummary: result.pdpSummary,
      });
      const resultWithPackage = { ...result, evidencePackage };

      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertAcknowledgedOutcome(pool, resultWithPackage),
        );
        if (saved) {
          input.packages.unshift(evidencePackage);
          upsertSignoff(input.signoffs, result.signoff);
          upsertReleaseEvent(input.releaseEvents, result.releaseEvent);
          return result;
        }
      }

      upsertEvent(input.events, result.event);
      input.packages.unshift(evidencePackage);
      upsertOutcome(input.outcomes, result.outcome);
      upsertSignoff(input.signoffs, result.signoff);
      upsertReleaseEvent(input.releaseEvents, result.releaseEvent);
      input.activities.unshift(result.acknowledgement.activity);
      return result;
    },
  };
}

async function selectOutcomeForm(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<ArcpOutcomeFormRow>(
    `
      select e.id as arcp_event_id, e.review_date, f.form_submission_id,
             f.status as form_status, f.validation_status, o.outcome_code,
             o.id as outcome_id, o.outcome_label, o.recommendations,
             o.conditions, o.next_review_date, o.extension_required,
             o.additional_training_time, o.status as outcome_status,
             s.id as signoff_id, s.signer_user_id, s.signer_role, s.signed_at,
             s.signature_hash, s.revoked_at, s.revoke_reason,
             r.id as release_event_id, r.released_by_user_id, r.released_at,
             r.release_note, r.status as release_status,
             (s.id is not null and s.revoked_at is null) as signed,
             (r.id is not null) as released
      from arcp_events e
      join arcp_outcome_forms f on f.arcp_event_id = e.id
      join arcp_outcomes o on o.arcp_event_id = e.id
      left join arcp_signoffs s on s.arcp_event_id = e.id
      left join arcp_release_events r on r.arcp_event_id = e.id
      where e.portfolio_id = $1
      order by e.review_date desc, f.generated_at desc
      limit 1
    `,
    [portfolioId],
  );

  return result.rows[0] ? outcomeFormFromRow(result.rows[0]) : null;
}

async function selectLatestEventId(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<{ id: string }>(
    `
      select id
      from arcp_events
      where portfolio_id = $1
      order by review_date desc, created_at desc
      limit 1
    `,
    [portfolioId],
  );

  return result.rows[0]?.id ?? null;
}

async function selectEvents(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<ArcpEventRow>(
    `
      select e.id, e.tenant_id, e.portfolio_id, e.programme_id, e.review_date,
             e.organisation_id, e.review_period_id, e.arcp_type,
             e.review_period_start, e.review_period_end, e.status,
             e.scheduled_by_user_id, e.scheduled_at,
             p.owner_user_id, p.title, p.portfolio_status, p.visibility_status,
             p.current_curriculum_version_id
      from arcp_events e
      join portfolios p on p.id = e.portfolio_id
      where e.portfolio_id = $1
      order by e.review_date desc, e.created_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(eventFromRow);
}

async function selectPanels(pool: QueryPool, programmeId?: string) {
  const result = await pool.query<ArcpPanelRow>(
    `
      select id, tenant_id, organisation_id, programme_id, panel_date, name,
             chair_user_id, status
      from arcp_panels
      where ($1::uuid is null or programme_id = $1)
        and deleted_at is null
      order by panel_date desc, created_at desc
    `,
    [programmeId ?? null],
  );

  return result.rows.map(panelFromRow);
}

async function selectPanelMembers(pool: QueryPool, arcpPanelId: string) {
  const result = await pool.query<ArcpPanelMemberRow>(
    `
      select id, arcp_panel_id, user_id, panel_role, attendance_status,
             can_sign, assigned_at
      from arcp_panel_members
      where arcp_panel_id = $1 and deleted_at is null
      order by assigned_at, created_at
    `,
    [arcpPanelId],
  );

  return result.rows.map(panelMemberFromRow);
}

async function selectReviewerAssignments(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<ArcpReviewerAssignmentRow>(
    `
      select a.id, a.arcp_event_id, a.arcp_panel_id, a.reviewer_user_id,
             a.assigned_by_user_id, a.assigned_at, a.status
      from arcp_reviewer_assignments a
      join arcp_events e on e.id = a.arcp_event_id
      where e.portfolio_id = $1
      order by a.assigned_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(reviewerAssignmentFromRow);
}

async function selectAccessWindows(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<ArcpAccessWindowRow>(
    `
      select id, arcp_event_id, user_id, portfolio_id, access_starts_at,
             access_ends_at, permissions_jsonb, granted_by_user_id, revoked_at, status
      from arcp_access_windows
      where portfolio_id = $1
      order by access_starts_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(accessWindowFromRow);
}

async function selectPreparationChecks(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<ArcpPreparationCheckRow>(
    `
      select c.id, c.arcp_event_id, c.check_key, c.check_status, c.message,
             c.generated_at, c.resolved_at
      from arcp_preparation_checks c
      join arcp_events e on e.id = c.arcp_event_id
      where e.portfolio_id = $1
      order by c.generated_at desc, c.check_key asc
    `,
    [portfolioId],
  );

  return result.rows.map(preparationCheckFromRow);
}

async function selectReviewerNotes(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<ArcpReviewerNoteRow>(
    `
      select n.id, n.arcp_event_id, n.reviewer_user_id, n.note_text,
             n.visibility, n.created_at
      from arcp_reviewer_notes n
      join arcp_events e on e.id = n.arcp_event_id
      where e.portfolio_id = $1
      order by n.created_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(noteFromRow);
}

async function selectAppeals(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<ArcpAppealRow>(
    `
      select id, arcp_event_id, portfolio_id, raised_by_user_id, raised_at,
             appeal_reason, status, outcome_notes, resolved_at
      from arcp_appeals
      where portfolio_id = $1
      order by raised_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(appealFromRow);
}

async function selectActionItems(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<ArcpActionItemRow>(
    `
      select i.id, i.arcp_event_id, i.assigned_to_user_id, i.title,
             i.description, i.due_date, i.status, i.linked_pdp_item_id
      from arcp_action_items i
      join arcp_events e on e.id = i.arcp_event_id
      where e.portfolio_id = $1
      order by i.created_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(actionItemFromRow);
}

async function insertReviewerAssignment(
  pool: QueryPool,
  assignment: ArcpReviewerAssignment,
) {
  const result = await pool.query<ArcpReviewerAssignmentRow>(
    `
      insert into arcp_reviewer_assignments (
        id, arcp_event_id, arcp_panel_id, reviewer_user_id,
        assigned_by_user_id, assigned_at, status
      )
      values ($1, $2, $3, $4, $5, $6, $7)
      returning id, arcp_event_id, arcp_panel_id, reviewer_user_id,
                assigned_by_user_id, assigned_at, status
    `,
    [
      assignment.id,
      assignment.arcpEventId,
      assignment.arcpPanelId,
      assignment.reviewerUserId,
      assignment.assignedByUserId,
      assignment.assignedAt,
      assignment.status,
    ],
  );

  return result.rows[0] ? reviewerAssignmentFromRow(result.rows[0]) : null;
}

async function insertAccessWindow(pool: QueryPool, window: ArcpAccessWindow) {
  const result = await pool.query<ArcpAccessWindowRow>(
    `
      insert into arcp_access_windows (
        id, arcp_event_id, user_id, portfolio_id, access_starts_at,
        access_ends_at, permissions_jsonb, granted_by_user_id, status
      )
      values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9)
      returning id, arcp_event_id, user_id, portfolio_id, access_starts_at,
                access_ends_at, permissions_jsonb, granted_by_user_id, revoked_at, status
    `,
    [
      window.id,
      window.arcpEventId,
      window.userId,
      window.portfolioId,
      window.startsAt,
      window.endsAt,
      window.permissions,
      window.grantedByUserId,
      window.status,
    ],
  );

  return result.rows[0] ? accessWindowFromRow(result.rows[0]) : null;
}

async function updateAccessWindow(pool: QueryPool, window: ArcpAccessWindow) {
  const result = await pool.query<ArcpAccessWindowRow>(
    `
      update arcp_access_windows
      set status = $2, revoked_at = $3, permissions_jsonb = $4::jsonb, updated_at = now()
      where id = $1
      returning id, arcp_event_id, user_id, portfolio_id, access_starts_at,
                access_ends_at, permissions_jsonb, granted_by_user_id, revoked_at, status
    `,
    [window.id, window.status, window.revokedAt, window.permissions],
  );

  return result.rows[0] ? accessWindowFromRow(result.rows[0]) : null;
}

async function insertPreparationChecks(
  pool: QueryPool,
  checks: ArcpPreparationCheck[],
) {
  const saved: ArcpPreparationCheck[] = [];
  for (const check of checks) {
    const result = await pool.query<ArcpPreparationCheckRow>(
      `
        insert into arcp_preparation_checks (
          id, arcp_event_id, check_key, check_status, message, generated_at,
          resolved_at
        )
        values ($1, $2, $3, $4, $5, $6, $7)
        on conflict (arcp_event_id, check_key) do update set
          check_status = excluded.check_status,
          message = excluded.message,
          generated_at = excluded.generated_at,
          resolved_at = excluded.resolved_at,
          updated_at = now()
        returning id, arcp_event_id, check_key, check_status, message,
                  generated_at, resolved_at
      `,
      [
        check.id,
        check.arcpEventId,
        check.checkKey,
        check.checkStatus,
        check.message,
        check.generatedAt,
        check.resolvedAt,
      ],
    );
    if (result.rows[0]) saved.push(preparationCheckFromRow(result.rows[0]));
  }

  return saved;
}

async function insertAppeal(
  pool: QueryPool,
  result: { event: ArcpEvent; appeal: ArcpAppeal },
) {
  await pool.query("begin");
  try {
    await pool.query(
      "update arcp_events set status = 'appealed', updated_at = now() where id = $1",
      [result.event.id],
    );
    await pool.query(
      `
        insert into arcp_appeals (
          id, arcp_event_id, portfolio_id, raised_by_user_id, raised_at,
          appeal_reason, status
        )
        values ($1, $2, $3, $4, $5, $6, $7)
      `,
      [
        result.appeal.id,
        result.appeal.arcpEventId,
        result.appeal.portfolioId,
        result.appeal.raisedByUserId,
        result.appeal.raisedAt,
        result.appeal.appealReason,
        result.appeal.status,
      ],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function insertActionItem(pool: QueryPool, actionItem: ArcpActionItem) {
  const result = await pool.query<ArcpActionItemRow>(
    `
      insert into arcp_action_items (
        id, arcp_event_id, assigned_to_user_id, title, description,
        due_date, status, linked_pdp_item_id
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8)
      returning id, arcp_event_id, assigned_to_user_id, title, description,
                due_date, status, linked_pdp_item_id
    `,
    [
      actionItem.id,
      actionItem.arcpEventId,
      actionItem.assignedToUserId,
      actionItem.title,
      actionItem.description,
      actionItem.dueDate,
      actionItem.status,
      actionItem.linkedPdpItemId,
    ],
  );

  return result.rows[0] ? actionItemFromRow(result.rows[0]) : null;
}

async function updateActionItem(pool: QueryPool, actionItem: ArcpActionItem) {
  const result = await pool.query<ArcpActionItemRow>(
    `
      update arcp_action_items
      set status = $2
      where id = $1
      returning id, arcp_event_id, assigned_to_user_id, title, description,
                due_date, status, linked_pdp_item_id
    `,
    [actionItem.id, actionItem.status],
  );

  return result.rows[0] ? actionItemFromRow(result.rows[0]) : null;
}

async function updateAppeal(pool: QueryPool, appeal: ArcpAppeal) {
  const result = await pool.query<ArcpAppealRow>(
    `
      update arcp_appeals
      set status = $2, outcome_notes = $3, resolved_at = $4
      where id = $1
      returning id, arcp_event_id, portfolio_id, raised_by_user_id, raised_at,
                appeal_reason, status, outcome_notes, resolved_at
    `,
    [appeal.id, appeal.status, appeal.outcomeNotes, appeal.resolvedAt],
  );

  return result.rows[0] ? appealFromRow(result.rows[0]) : null;
}

async function insertReviewerNote(pool: QueryPool, note: ArcpReviewerNote) {
  await pool.query(
    `
      insert into arcp_reviewer_notes (
        id, arcp_event_id, reviewer_user_id, note_text, visibility, created_at
      )
      values ($1, $2, $3, $4, $5, $6)
    `,
    [
      note.id,
      note.arcpEventId,
      note.reviewerUserId,
      note.noteText,
      note.visibility,
      note.createdAt,
    ],
  );

  return true;
}

async function selectEvidencePackage(pool: QueryPool, portfolioId: string) {
  const packageResult = await pool.query<ArcpEvidencePackageRow>(
    `
      select p.id, p.arcp_event_id, p.generated_at, p.generated_by_user_id,
             p.included_folder_ids, p.included_review_ids,
             p.included_activity_ids, p.included_requirement_snapshot_id,
             p.package_status, p.metadata_jsonb, e.review_date
      from arcp_evidence_packages p
      join arcp_events e on e.id = p.arcp_event_id
      where e.portfolio_id = $1
      order by p.generated_at desc
      limit 1
    `,
    [portfolioId],
  );
  const row = packageResult.rows[0];
  if (!row) return null;

  const includedActivityIds = jsonStringArray(row.included_activity_ids);
  const activityResult =
    includedActivityIds.length === 0
      ? { rows: [] as ArcpEvidencePackageActivityRow[] }
      : await pool.query<ArcpEvidencePackageActivityRow>(
          `
            select id, title, activity_type, submission_status
            from activities
            where id = any($1::uuid[])
          `,
          [includedActivityIds],
        );

  return {
    id: row.id,
    arcpEventId: row.arcp_event_id,
    generatedAt: new Date(row.generated_at).toISOString(),
    generatedByUserId: row.generated_by_user_id,
    includedFolderIds: jsonStringArray(row.included_folder_ids),
    includedReviewIds: jsonStringArray(row.included_review_ids),
    includedActivityIds,
    includedRequirementSnapshotId:
      row.included_requirement_snapshot_id ?? undefined,
    packageStatus: row.package_status,
    pdpSummary: pdpReviewSummary(row.metadata_jsonb?.pdpSummary),
    reviewDate: new Date(row.review_date),
    includedActivities: activityResult.rows.map((activity) => ({
      id: activity.id,
      title: activity.title,
      activityType: activity.activity_type,
      submissionStatus: activity.submission_status,
    })),
  };
}

async function selectOutcomeSummaries(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<ArcpOutcomeSummaryRow>(
    `
      select e.id as arcp_event_id, e.review_date, e.review_period_start,
             e.review_period_end, e.status as event_status, o.outcome_code,
             o.id as outcome_id, o.outcome_label, o.recommendations,
             o.conditions, o.next_review_date, o.extension_required,
             o.additional_training_time, o.status as outcome_status
      from arcp_events e
      join arcp_outcomes o on o.arcp_event_id = e.id
      where e.portfolio_id = $1 and e.status in ('released', 'acknowledged')
      order by e.review_date desc
    `,
    [portfolioId],
  );

  return result.rows.map(summaryFromRow);
}

async function insertSubmittedOutcome(
  pool: QueryPool,
  result: {
    event: ArcpEvent;
    outcome: ArcpOutcome;
    signoffFormSubmissionId: string;
    includedActivityIds: string[];
    evidencePackage: ArcpEvidencePackage;
    pdpSummary?: PdpReviewSummary;
  },
) {
  await pool.query("begin");
  try {
    await insertArcpEvent(pool, result.event);
    await pool.query(
      `
        insert into arcp_evidence_packages (
          id, arcp_event_id, generated_at, generated_by_user_id,
          included_folder_ids, included_review_ids, included_activity_ids,
          included_requirement_snapshot_id, package_status, metadata_jsonb
        )
        values ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7::jsonb, $8, $9, $10)
      `,
      [
        result.evidencePackage.id,
        result.event.id,
        result.evidencePackage.generatedAt,
        result.evidencePackage.generatedByUserId,
        result.evidencePackage.includedFolderIds,
        result.evidencePackage.includedReviewIds,
        result.evidencePackage.includedActivityIds,
        result.evidencePackage.includedRequirementSnapshotId ?? null,
        result.evidencePackage.packageStatus,
        { pdpSummary: result.pdpSummary },
      ],
    );
    await insertOutcomeFormSubmission(
      pool,
      result.event,
      result.signoffFormSubmissionId,
    );
    await pool.query(
      `
        insert into arcp_outcome_forms (
          arcp_event_id, form_submission_id, generated_by_user_id, status, validation_status
        )
        values ($1, $2, 'reviewer_1', 'submitted', 'valid')
      `,
      [result.event.id, result.signoffFormSubmissionId],
    );
    await pool.query(
      `
        insert into arcp_outcomes (
          id, arcp_event_id, outcome_code, outcome_label, recommendations,
          conditions, next_review_date, extension_required,
          additional_training_time, status
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `,
      [
        result.outcome.id,
        result.outcome.arcpEventId,
        result.outcome.outcomeCode,
        result.outcome.outcomeLabel,
        result.outcome.recommendations ?? null,
        result.outcome.conditions ?? null,
        result.outcome.nextReviewDate
          ? dateOnly(result.outcome.nextReviewDate)
          : null,
        result.outcome.extensionRequired,
        result.outcome.additionalTrainingTime ?? null,
        result.outcome.status,
      ],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function updateSignedOutcome(
  pool: QueryPool,
  result: {
    event: ArcpEvent;
    outcome: ArcpOutcome;
    signoffFormSubmissionId: string;
    signatureHash: string;
    signoff: ArcpSignoff;
  },
) {
  await pool.query("begin");
  try {
    await pool.query(
      "update arcp_events set status = 'signed', updated_at = now() where id = $1",
      [result.event.id],
    );
    await pool.query(
      "update arcp_outcomes set status = 'signed', updated_at = now() where arcp_event_id = $1",
      [result.event.id],
    );
    await pool.query(
      "update arcp_outcome_forms set status = 'signed', validation_status = 'valid', updated_at = now() where arcp_event_id = $1",
      [result.event.id],
    );
    await pool.query(
      `
        insert into arcp_signoffs (
          id, arcp_event_id, form_submission_id, signer_user_id, signer_role,
          signed_at, signature_hash, revoked_at, revoke_reason
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `,
      [
        result.signoff.id,
        result.signoff.arcpEventId,
        result.signoff.formSubmissionId,
        result.signoff.signerUserId,
        result.signoff.signerRole,
        result.signoff.signedAt,
        result.signoff.signatureHash,
        result.signoff.revokedAt ?? null,
        result.signoff.revokeReason ?? null,
      ],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function updateReleasedOutcome(
  pool: QueryPool,
  result: {
    event: ArcpEvent;
    outcome: ArcpOutcome;
    releaseEvent: ArcpReleaseEvent;
  },
) {
  await pool.query("begin");
  try {
    await pool.query(
      "update arcp_events set status = 'released', updated_at = now() where id = $1",
      [result.event.id],
    );
    await pool.query(
      "update arcp_outcomes set status = 'released', updated_at = now() where arcp_event_id = $1",
      [result.event.id],
    );
    await pool.query(
      `
        insert into arcp_release_events (
          id, arcp_event_id, released_by_user_id, released_at, release_note, status
        )
        values ($1, $2, $3, $4, $5, $6)
      `,
      [
        result.releaseEvent.id,
        result.releaseEvent.arcpEventId,
        result.releaseEvent.releasedByUserId,
        result.releaseEvent.releasedAt,
        result.releaseEvent.releaseNote ?? null,
        result.releaseEvent.status,
      ],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function insertAcknowledgement(
  pool: QueryPool,
  result: {
    event: ArcpEvent;
    outcome: ArcpOutcome;
    acknowledgement: ArcpAcknowledgement;
  },
) {
  await pool.query("begin");
  try {
    await pool.query(
      "update arcp_events set status = 'acknowledged', updated_at = now() where id = $1",
      [result.event.id],
    );
    await insertAcknowledgementActivity(pool, result.acknowledgement);
    await insertAcknowledgementRecord(pool, result.acknowledgement);
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function insertAcknowledgedOutcome(
  pool: QueryPool,
  result: {
    event: ArcpEvent;
    outcome: ArcpOutcome;
    acknowledgement: ArcpAcknowledgement;
    signoffFormSubmissionId: string;
    signatureHash: string;
    includedActivityIds: string[];
    evidencePackage: ArcpEvidencePackage;
    signoff: ArcpSignoff;
    releaseEvent: ArcpReleaseEvent;
    pdpSummary?: PdpReviewSummary;
  },
) {
  await pool.query("begin");
  try {
    await insertArcpEvent(pool, result.event);
    await pool.query(
      `
        insert into arcp_evidence_packages (
          id, arcp_event_id, generated_at, generated_by_user_id,
          included_folder_ids, included_review_ids, included_activity_ids,
          included_requirement_snapshot_id, package_status, metadata_jsonb
        )
        values ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7::jsonb, $8, $9, $10)
      `,
      [
        result.evidencePackage.id,
        result.event.id,
        result.evidencePackage.generatedAt,
        result.evidencePackage.generatedByUserId,
        result.evidencePackage.includedFolderIds,
        result.evidencePackage.includedReviewIds,
        result.evidencePackage.includedActivityIds,
        result.evidencePackage.includedRequirementSnapshotId ?? null,
        result.evidencePackage.packageStatus,
        { pdpSummary: result.pdpSummary },
      ],
    );
    await insertOutcomeFormSubmission(
      pool,
      result.event,
      result.signoffFormSubmissionId,
    );
    await pool.query(
      `
        insert into arcp_outcome_forms (
          arcp_event_id, form_submission_id, generated_by_user_id, status, validation_status
        )
        values ($1, $2, 'reviewer_1', 'submitted', 'valid')
      `,
      [result.event.id, result.signoffFormSubmissionId],
    );
    await pool.query(
      `
        insert into arcp_outcomes (
          id, arcp_event_id, outcome_code, outcome_label, recommendations,
          conditions, next_review_date, extension_required,
          additional_training_time, status
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `,
      [
        result.outcome.id,
        result.outcome.arcpEventId,
        result.outcome.outcomeCode,
        result.outcome.outcomeLabel,
        result.outcome.recommendations ?? null,
        result.outcome.conditions ?? null,
        result.outcome.nextReviewDate
          ? dateOnly(result.outcome.nextReviewDate)
          : null,
        result.outcome.extensionRequired,
        result.outcome.additionalTrainingTime ?? null,
        result.outcome.status,
      ],
    );
    await pool.query(
      `
        insert into arcp_signoffs (
          id, arcp_event_id, form_submission_id, signer_user_id, signer_role,
          signed_at, signature_hash, revoked_at, revoke_reason
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `,
      [
        result.signoff.id,
        result.signoff.arcpEventId,
        result.signoff.formSubmissionId,
        result.signoff.signerUserId,
        result.signoff.signerRole,
        result.signoff.signedAt,
        result.signoff.signatureHash,
        result.signoff.revokedAt ?? null,
        result.signoff.revokeReason ?? null,
      ],
    );
    await pool.query(
      `
        insert into arcp_release_events (
          id, arcp_event_id, released_by_user_id, released_at, release_note, status
        )
        values ($1, $2, $3, $4, $5, $6)
      `,
      [
        result.releaseEvent.id,
        result.releaseEvent.arcpEventId,
        result.releaseEvent.releasedByUserId,
        result.releaseEvent.releasedAt,
        result.releaseEvent.releaseNote ?? null,
        result.releaseEvent.status,
      ],
    );
    await pool.query(
      "update arcp_outcome_forms set status = 'signed', updated_at = now() where arcp_event_id = $1",
      [result.event.id],
    );
    await insertAcknowledgementActivity(pool, result.acknowledgement);
    await insertAcknowledgementRecord(pool, result.acknowledgement);
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function insertArcpEvent(pool: QueryPool, event: ArcpEvent) {
  await pool.query(
    `
      insert into arcp_events (
        id, tenant_id, portfolio_id, programme_id, organisation_id,
        review_period_id, arcp_type, review_date, review_period_start,
        review_period_end, status, scheduled_by_user_id, scheduled_at
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      on conflict (id) do update set status = excluded.status, updated_at = now()
    `,
    [
      event.id,
      event.tenantId,
      event.portfolio.id,
      event.programmeId ?? event.portfolio.programmeId ?? null,
      event.organisationId ?? null,
      event.reviewPeriodId ?? null,
      event.arcpType,
      dateOnly(event.reviewDate),
      dateOnly(event.reviewPeriodStart),
      dateOnly(event.reviewPeriodEnd),
      event.status,
      event.scheduledByUserId,
      event.scheduledAt,
    ],
  );
}

async function insertPanel(pool: QueryPool, panel: ArcpPanel) {
  await pool.query(
    `
      insert into arcp_panels (
        id, tenant_id, organisation_id, programme_id, panel_date, name,
        chair_user_id, status
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8)
      on conflict (id) do update set
        panel_date = excluded.panel_date,
        name = excluded.name,
        chair_user_id = excluded.chair_user_id,
        status = excluded.status,
        updated_at = now()
    `,
    [
      panel.id,
      panel.tenantId,
      panel.organisationId ?? null,
      panel.programmeId ?? null,
      dateOnly(panel.panelDate),
      panel.name,
      panel.chairUserId ?? null,
      panel.status,
    ],
  );

  return true;
}

async function insertPanelMember(pool: QueryPool, member: ArcpPanelMember) {
  await pool.query(
    `
      insert into arcp_panel_members (
        id, arcp_panel_id, user_id, panel_role, attendance_status, can_sign,
        assigned_at
      )
      values ($1, $2, $3, $4, $5, $6, $7)
      on conflict (arcp_panel_id, user_id) do update set
        panel_role = excluded.panel_role,
        attendance_status = excluded.attendance_status,
        can_sign = excluded.can_sign,
        assigned_at = excluded.assigned_at,
        updated_at = now()
    `,
    [
      member.id,
      member.arcpPanelId,
      member.userId,
      member.panelRole,
      member.attendanceStatus,
      member.canSign,
      member.assignedAt,
    ],
  );

  return true;
}

async function insertOutcomeFormSubmission(
  pool: QueryPool,
  event: ArcpEvent,
  formSubmissionId: string,
) {
  await pool.query(
    `
      insert into form_submissions (
        id, tenant_id, form_template_version_id, portfolio_id, subject_user_id,
        completed_by_user_id, status, submitted_at, locked_at, locked_by_user_id
      )
      values ($1, $2, $3, $4, $5, 'reviewer_1', 'locked', now(), now(), 'reviewer_1')
      on conflict (id) do nothing
    `,
    [
      formSubmissionId,
      event.portfolio.tenantId,
      demoArcpIds.formTemplateVersionId,
      event.portfolio.id,
      event.portfolio.ownerUserId,
    ],
  );
}

async function insertAcknowledgementActivity(
  pool: QueryPool,
  acknowledgement: ArcpAcknowledgement,
) {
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
      acknowledgement.activity.id,
      acknowledgement.activity.tenantId,
      acknowledgement.activity.portfolioId,
      acknowledgement.activity.creatorUserId,
      acknowledgement.activity.ownerUserId,
      acknowledgement.activity.activityType,
      acknowledgement.activity.title,
      acknowledgement.activity.summary ?? null,
      acknowledgement.activity.body,
      acknowledgement.activity.visibility,
      acknowledgement.activity.submissionStatus,
      {
        tagIds: acknowledgement.activity.tagIds,
        fileIds: acknowledgement.activity.fileIds,
        curriculumNodeIds: acknowledgement.activity.curriculumNodeIds,
      },
    ],
  );
}

async function insertAcknowledgementRecord(
  pool: QueryPool,
  acknowledgement: ArcpAcknowledgement,
) {
  await pool.query(
    `
      insert into arcp_acknowledgements (
        id, arcp_event_id, trainee_user_id, acknowledged_at,
        acknowledgement_text, understands_not_accepts_boolean, appeal_intent,
        signature_hash
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8)
      on conflict (arcp_event_id, trainee_user_id) do nothing
    `,
    [
      acknowledgement.id,
      acknowledgement.arcpEventId,
      acknowledgement.traineeUserId,
      acknowledgement.acknowledgedAt,
      acknowledgement.acknowledgementText ?? null,
      acknowledgement.understandsNotAccepts,
      acknowledgement.appealIntent,
      acknowledgement.signatureHash,
    ],
  );
}

async function ignoreDbErrors<T>(operation: () => Promise<T>) {
  try {
    return await operation();
  } catch (error) {
    if (process.env.DB_REPO_DEBUG === "1") {
      console.error(error);
    }
    return undefined;
  }
}

function dateOnly(date: Date) {
  return date.toISOString().slice(0, 10);
}

function acknowledgementHash(acknowledgement: ArcpAcknowledgement) {
  return createHash("sha256")
    .update(`${acknowledgement.arcpEventId}:${acknowledgement.traineeUserId}`)
    .digest("hex");
}

type ArcpOutcomeSummary = {
  arcpEventId: string;
  reviewDate: Date;
  reviewPeriodStart: Date;
  reviewPeriodEnd: Date;
  eventStatus: ArcpEvent["status"];
  outcomeId: string;
  outcomeCode: string;
  outcomeLabel: string;
  recommendations?: string;
  conditions?: string;
  nextReviewDate?: Date;
  extensionRequired: boolean;
  additionalTrainingTime?: string;
  outcomeStatus: ArcpOutcome["status"];
};

type ArcpOutcomeSummaryRow = {
  arcp_event_id: string;
  review_date: Date | string;
  review_period_start: Date | string;
  review_period_end: Date | string;
  event_status: ArcpEvent["status"];
  outcome_id: string;
  outcome_code: string;
  outcome_label: string;
  recommendations?: string | null;
  conditions?: string | null;
  next_review_date?: Date | string | null;
  extension_required: boolean;
  additional_training_time?: string | null;
  outcome_status: ArcpOutcome["status"];
};

type ArcpEventRow = {
  id: string;
  tenant_id: string;
  portfolio_id: string;
  programme_id: string | null;
  organisation_id: string | null;
  review_period_id: string | null;
  arcp_type: ArcpEvent["arcpType"];
  review_date: Date | string;
  review_period_start: Date | string;
  review_period_end: Date | string;
  status: ArcpEvent["status"];
  scheduled_by_user_id: string;
  scheduled_at: Date | string;
  owner_user_id: string;
  title: string;
  portfolio_status: ArcpEvent["portfolio"]["status"];
  visibility_status: ArcpEvent["portfolio"]["visibility"];
  current_curriculum_version_id?: string | null;
};

type ArcpPanelRow = {
  id: string;
  tenant_id: string;
  organisation_id?: string | null;
  programme_id?: string | null;
  panel_date: Date | string;
  name: string;
  chair_user_id?: string | null;
  status: ArcpPanel["status"];
};

type ArcpPanelMemberRow = {
  id: string;
  arcp_panel_id: string;
  user_id: string;
  panel_role: ArcpPanelMember["panelRole"];
  attendance_status: ArcpPanelMember["attendanceStatus"];
  can_sign: boolean;
  assigned_at: Date | string;
};

type ArcpEvidencePackageRow = {
  id: string;
  arcp_event_id: string;
  generated_at: Date | string;
  generated_by_user_id: string;
  included_folder_ids: unknown;
  included_review_ids: unknown;
  included_activity_ids: unknown;
  included_requirement_snapshot_id?: string | null;
  package_status: ArcpEvidencePackage["packageStatus"];
  metadata_jsonb: Record<string, unknown> | null;
  review_date: Date | string;
};

type ArcpEvidencePackageActivityRow = {
  id: string;
  title: string;
  activity_type: string;
  submission_status: string;
};

type ArcpReviewerNoteRow = {
  id: string;
  arcp_event_id: string;
  reviewer_user_id: string;
  note_text: string;
  visibility: ArcpReviewerNote["visibility"];
  created_at: Date | string;
};

type ArcpReviewerAssignmentRow = {
  id: string;
  arcp_event_id: string;
  arcp_panel_id?: string | null;
  reviewer_user_id: string;
  assigned_by_user_id: string;
  assigned_at: Date | string;
  status: ArcpReviewerAssignment["status"];
};

type ArcpAccessWindowRow = {
  id: string;
  arcp_event_id: string;
  user_id: string;
  portfolio_id: string;
  access_starts_at: Date | string;
  access_ends_at: Date | string;
  permissions_jsonb: Record<string, unknown>;
  granted_by_user_id: string;
  revoked_at?: Date | string | null;
  status: ArcpAccessWindow["status"];
};

type ArcpPreparationCheckRow = {
  id: string;
  arcp_event_id: string;
  check_key: ArcpPreparationCheck["checkKey"];
  check_status: ArcpPreparationCheck["checkStatus"];
  message?: string | null;
  generated_at: Date | string;
  resolved_at?: Date | string | null;
};

type ArcpOutcomeFormRow = {
  arcp_event_id: string;
  review_date: Date | string;
  form_submission_id: string;
  form_status: ArcpOutcomeFormSummary["formStatus"];
  validation_status: string;
  outcome_id: string;
  outcome_code: string;
  outcome_label: string;
  recommendations?: string | null;
  conditions?: string | null;
  next_review_date?: Date | string | null;
  extension_required: boolean;
  additional_training_time?: string | null;
  outcome_status: ArcpOutcome["status"];
  signoff_id?: string | null;
  signer_user_id?: string | null;
  signer_role?: string | null;
  signed_at?: Date | string | null;
  signature_hash?: string | null;
  revoked_at?: Date | string | null;
  revoke_reason?: string | null;
  release_event_id?: string | null;
  released_by_user_id?: string | null;
  released_at?: Date | string | null;
  release_note?: string | null;
  release_status?: ArcpReleaseEvent["status"] | null;
  signed: boolean;
  released: boolean;
};

type ArcpAppealRow = {
  id: string;
  arcp_event_id: string;
  portfolio_id: string;
  raised_by_user_id: string;
  raised_at: Date | string;
  appeal_reason: string;
  status: ArcpAppeal["status"];
  outcome_notes?: string | null;
  resolved_at?: Date | string | null;
};

type ArcpActionItemRow = {
  id: string;
  arcp_event_id: string;
  assigned_to_user_id: string;
  title: string;
  description?: string | null;
  due_date?: Date | string | null;
  status: ArcpActionItem["status"];
  linked_pdp_item_id?: string | null;
};

function summaryFromEvent(
  event: ArcpEvent,
  outcome: ArcpOutcome,
): ArcpOutcomeSummary {
  return {
    arcpEventId: event.id,
    reviewDate: event.reviewDate,
    reviewPeriodStart: event.reviewPeriodStart,
    reviewPeriodEnd: event.reviewPeriodEnd,
    eventStatus: event.status,
    outcomeId: outcome.id,
    outcomeCode: outcome.outcomeCode,
    outcomeLabel: outcome.outcomeLabel,
    recommendations: outcome.recommendations,
    conditions: outcome.conditions,
    nextReviewDate: outcome.nextReviewDate,
    extensionRequired: outcome.extensionRequired,
    additionalTrainingTime: outcome.additionalTrainingTime,
    outcomeStatus: outcome.status,
  };
}

function summaryFromRow(row: ArcpOutcomeSummaryRow): ArcpOutcomeSummary {
  return {
    arcpEventId: row.arcp_event_id,
    reviewDate: new Date(row.review_date),
    reviewPeriodStart: new Date(row.review_period_start),
    reviewPeriodEnd: new Date(row.review_period_end),
    eventStatus: row.event_status,
    outcomeId: row.outcome_id,
    outcomeCode: row.outcome_code,
    outcomeLabel: row.outcome_label,
    recommendations: row.recommendations ?? undefined,
    conditions: row.conditions ?? undefined,
    nextReviewDate: row.next_review_date
      ? new Date(row.next_review_date)
      : undefined,
    extensionRequired: row.extension_required,
    additionalTrainingTime: row.additional_training_time ?? undefined,
    outcomeStatus: row.outcome_status,
  };
}

function eventFromRow(row: ArcpEventRow): ArcpEvent {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    portfolio: {
      id: row.portfolio_id,
      tenantId: row.tenant_id,
      ownerUserId: row.owner_user_id,
      programmeId: row.programme_id ?? "",
      title: row.title,
      status: row.portfolio_status,
      visibility: row.visibility_status,
      currentCurriculumVersionId:
        row.current_curriculum_version_id ?? undefined,
    },
    programmeId: row.programme_id ?? undefined,
    organisationId: row.organisation_id ?? undefined,
    reviewPeriodId: row.review_period_id ?? undefined,
    arcpType: row.arcp_type,
    reviewDate: new Date(row.review_date),
    reviewPeriodStart: new Date(row.review_period_start),
    reviewPeriodEnd: new Date(row.review_period_end),
    status: row.status,
    scheduledByUserId: row.scheduled_by_user_id,
    scheduledAt: row.scheduled_at instanceof Date ? row.scheduled_at : new Date(row.scheduled_at),
  };
}

function panelFromRow(row: ArcpPanelRow): ArcpPanel {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    organisationId: row.organisation_id ?? undefined,
    programmeId: row.programme_id ?? undefined,
    panelDate: new Date(row.panel_date),
    name: row.name,
    chairUserId: row.chair_user_id ?? undefined,
    status: row.status,
  };
}

function panelMemberFromRow(row: ArcpPanelMemberRow): ArcpPanelMember {
  return {
    id: row.id,
    arcpPanelId: row.arcp_panel_id,
    userId: row.user_id,
    panelRole: row.panel_role,
    attendanceStatus: row.attendance_status,
    canSign: row.can_sign,
    assignedAt: row.assigned_at instanceof Date ? row.assigned_at : new Date(row.assigned_at),
  };
}

function latestPackageSummary(
  portfolioId: string,
  packages: readonly ArcpEvidencePackage[],
  events: readonly ArcpEvent[],
  activities: readonly Activity[],
): ArcpEvidencePackageSummary | null {
  const packageRow = packages
    .filter((item) =>
      events.some(
        (event) =>
          event.id === item.arcpEventId && event.portfolio.id === portfolioId,
      ),
    )
    .sort((a, b) => b.generatedAt.localeCompare(a.generatedAt))[0];
  if (!packageRow) return null;

  const event = events.find((item) => item.id === packageRow.arcpEventId);
  if (!event) return null;

  return {
    ...packageRow,
    reviewDate: event.reviewDate,
    includedActivities: activities
      .filter((activity) =>
        packageRow.includedActivityIds.includes(activity.id),
      )
      .map((activity) => ({
        id: activity.id,
        title: activity.title,
        activityType: activity.activityType,
        submissionStatus: activity.submissionStatus,
      })),
  };
}

function latestEvent(events: readonly ArcpEvent[], portfolioId: string) {
  return [...events]
    .reverse()
    .find((event) => event.portfolio.id === portfolioId);
}

function latestOutcomeForm(
  events: readonly ArcpEvent[],
  outcomes: readonly ArcpOutcome[],
  signoffs: readonly ArcpSignoff[],
  releaseEvents: readonly ArcpReleaseEvent[],
  portfolioId: string,
): ArcpOutcomeFormSummary | null {
  const event = latestEvent(events, portfolioId);
  const outcome = event
    ? outcomes.find((item) => item.arcpEventId === event.id)
    : undefined;
  if (!event || !outcome) return null;
  const signoff = signoffs
    .filter((item) => item.arcpEventId === event.id)
    .sort((a, b) => b.signedAt.localeCompare(a.signedAt))[0];
  const releaseEvent = releaseEvents
    .filter((item) => item.arcpEventId === event.id)
    .sort((a, b) => b.releasedAt.localeCompare(a.releasedAt))[0];

  return {
    arcpEventId: event.id,
    reviewDate: event.reviewDate,
    formStatus:
      event.status === "signed" ||
      event.status === "released" ||
      event.status === "acknowledged"
        ? "signed"
        : "submitted",
    validationStatus: "valid",
    outcomeId: outcome.id,
    outcomeCode: outcome.outcomeCode,
    outcomeLabel: outcome.outcomeLabel,
    recommendations: outcome.recommendations,
    conditions: outcome.conditions,
    nextReviewDate: outcome.nextReviewDate,
    extensionRequired: outcome.extensionRequired,
    additionalTrainingTime: outcome.additionalTrainingTime,
    outcomeStatus: outcome.status,
    signed:
      event.status === "signed" ||
        event.status === "released" ||
        event.status === "acknowledged",
    signoff,
    released: event.status === "released" || event.status === "acknowledged",
    releaseEvent,
  };
}

function noteFromRow(row: ArcpReviewerNoteRow): ArcpReviewerNote {
  return {
    id: row.id,
    arcpEventId: row.arcp_event_id,
    reviewerUserId: row.reviewer_user_id,
    noteText: row.note_text,
    visibility: row.visibility,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

function reviewerAssignmentFromRow(
  row: ArcpReviewerAssignmentRow,
): ArcpReviewerAssignment {
  return {
    id: row.id,
    arcpEventId: row.arcp_event_id,
    arcpPanelId: row.arcp_panel_id ?? undefined,
    reviewerUserId: row.reviewer_user_id,
    assignedByUserId: row.assigned_by_user_id,
    assignedAt: new Date(row.assigned_at).toISOString(),
    status: row.status,
  };
}

function accessWindowFromRow(row: ArcpAccessWindowRow): ArcpAccessWindow {
  return {
    id: row.id,
    arcpEventId: row.arcp_event_id,
    userId: row.user_id,
    portfolioId: row.portfolio_id,
    startsAt: new Date(row.access_starts_at),
    endsAt: new Date(row.access_ends_at),
    permissions: row.permissions_jsonb,
    grantedByUserId: row.granted_by_user_id,
    status: row.status,
    revokedAt: row.revoked_at ? new Date(row.revoked_at) : undefined,
  };
}

function preparationCheckFromRow(
  row: ArcpPreparationCheckRow,
): ArcpPreparationCheck {
  return {
    id: row.id,
    arcpEventId: row.arcp_event_id,
    checkKey: row.check_key,
    checkStatus: row.check_status,
    message: row.message ?? undefined,
    generatedAt: new Date(row.generated_at).toISOString(),
    resolvedAt: row.resolved_at
      ? new Date(row.resolved_at).toISOString()
      : undefined,
  };
}

function outcomeFormFromRow(row: ArcpOutcomeFormRow): ArcpOutcomeFormSummary {
  return {
    arcpEventId: row.arcp_event_id,
    reviewDate: new Date(row.review_date),
    formSubmissionId: row.form_submission_id,
    formStatus: row.form_status,
    validationStatus: row.validation_status,
    outcomeId: row.outcome_id,
    outcomeCode: row.outcome_code,
    outcomeLabel: row.outcome_label,
    recommendations: row.recommendations ?? undefined,
    conditions: row.conditions ?? undefined,
    nextReviewDate: row.next_review_date
      ? new Date(row.next_review_date)
      : undefined,
    extensionRequired: row.extension_required,
    additionalTrainingTime: row.additional_training_time ?? undefined,
    outcomeStatus: row.outcome_status,
    signed: row.signed,
    signoff:
      row.signoff_id &&
      row.signer_user_id &&
      row.signer_role &&
      row.signed_at &&
      row.signature_hash
        ? {
            id: row.signoff_id,
            arcpEventId: row.arcp_event_id,
            formSubmissionId: row.form_submission_id,
            signerUserId: row.signer_user_id,
            signerRole: row.signer_role,
            signedAt: new Date(row.signed_at).toISOString(),
            signatureHash: row.signature_hash,
            revokedAt: row.revoked_at
              ? new Date(row.revoked_at).toISOString()
              : undefined,
            revokeReason: row.revoke_reason ?? undefined,
          }
        : undefined,
    released: row.released,
    releaseEvent:
      row.release_event_id &&
      row.released_by_user_id &&
      row.released_at &&
      row.release_status
        ? {
            id: row.release_event_id,
            arcpEventId: row.arcp_event_id,
            releasedByUserId: row.released_by_user_id,
            releasedAt: new Date(row.released_at).toISOString(),
            releaseNote: row.release_note ?? undefined,
            status: row.release_status,
          }
        : undefined,
  };
}

function appealFromRow(row: ArcpAppealRow): ArcpAppeal {
  return {
    id: row.id,
    arcpEventId: row.arcp_event_id,
    portfolioId: row.portfolio_id,
    raisedByUserId: row.raised_by_user_id,
    raisedAt: new Date(row.raised_at).toISOString(),
    appealReason: row.appeal_reason,
    status: row.status,
    outcomeNotes: row.outcome_notes ?? undefined,
    resolvedAt: row.resolved_at
      ? new Date(row.resolved_at).toISOString()
      : undefined,
  };
}

function actionItemFromRow(row: ArcpActionItemRow): ArcpActionItem {
  return {
    id: row.id,
    arcpEventId: row.arcp_event_id,
    assignedToUserId: row.assigned_to_user_id,
    title: row.title,
    description: row.description ?? undefined,
    dueDate: row.due_date
      ? new Date(row.due_date).toISOString().slice(0, 10)
      : undefined,
    status: row.status,
    linkedPdpItemId: row.linked_pdp_item_id ?? undefined,
  };
}

function upsertEvent(events: ArcpEvent[], event: ArcpEvent) {
  const index = events.findIndex((item) => item.id === event.id);
  if (index === -1) events.push(event);
  else events[index] = event;
}

function upsertPanel(panels: ArcpPanel[] | undefined, panel: ArcpPanel) {
  if (!panels) return;
  const index = panels.findIndex((item) => item.id === panel.id);
  if (index === -1) panels.unshift(panel);
  else panels[index] = panel;
}

function upsertPanelMember(
  members: ArcpPanelMember[] | undefined,
  member: ArcpPanelMember,
) {
  if (!members) return;
  const index = members.findIndex(
    (item) =>
      item.arcpPanelId === member.arcpPanelId && item.userId === member.userId,
  );
  if (index === -1) members.unshift(member);
  else members[index] = member;
}

function upsertAppeal(appeals: ArcpAppeal[], appeal: ArcpAppeal) {
  const index = appeals.findIndex((item) => item.id === appeal.id);
  if (index === -1) appeals.unshift(appeal);
  else appeals[index] = appeal;
}

function upsertActionItem(
  actionItems: ArcpActionItem[],
  actionItem: ArcpActionItem,
) {
  const index = actionItems.findIndex((item) => item.id === actionItem.id);
  if (index === -1) actionItems.unshift(actionItem);
  else actionItems[index] = actionItem;
}

function upsertReviewerAssignment(
  assignments: ArcpReviewerAssignment[],
  assignment: ArcpReviewerAssignment,
) {
  const index = assignments.findIndex((item) => item.id === assignment.id);
  if (index === -1) assignments.unshift(assignment);
  else assignments[index] = assignment;
}

function upsertAccessWindow(
  windows: ArcpAccessWindow[],
  window: ArcpAccessWindow,
) {
  const index = windows.findIndex((item) => item.id === window.id);
  if (index === -1) windows.unshift(window);
  else windows[index] = window;
}

function upsertPreparationCheck(
  checks: ArcpPreparationCheck[],
  check: ArcpPreparationCheck,
) {
  const index = checks.findIndex(
    (item) =>
      item.arcpEventId === check.arcpEventId &&
      item.checkKey === check.checkKey,
  );
  if (index === -1) checks.unshift(check);
  else checks[index] = check;
}

function upsertOutcome(outcomes: ArcpOutcome[], outcome: ArcpOutcome) {
  const index = outcomes.findIndex(
    (item) => item.arcpEventId === outcome.arcpEventId,
  );
  if (index === -1) outcomes.push(outcome);
  else outcomes[index] = outcome;
}

function upsertSignoff(
  signoffs: ArcpSignoff[] | undefined,
  signoff: ArcpSignoff,
) {
  if (!signoffs) return;
  const index = signoffs.findIndex((item) => item.id === signoff.id);
  if (index === -1) signoffs.unshift(signoff);
  else signoffs[index] = signoff;
}

function upsertReleaseEvent(
  releaseEvents: ArcpReleaseEvent[] | undefined,
  releaseEvent: ArcpReleaseEvent,
) {
  if (!releaseEvents) return;
  const index = releaseEvents.findIndex((item) => item.id === releaseEvent.id);
  if (index === -1) releaseEvents.unshift(releaseEvent);
  else releaseEvents[index] = releaseEvent;
}

function jsonStringArray(value: unknown) {
  if (Array.isArray(value))
    return value.filter((item) => typeof item === "string");
  if (typeof value !== "string") return [];

  const parsed = JSON.parse(value) as unknown;
  return Array.isArray(parsed)
    ? parsed.filter((item) => typeof item === "string")
    : [];
}

function pdpReviewSummary(value: unknown): PdpReviewSummary | undefined {
  if (!value || typeof value !== "object") return undefined;
  const summary = value as PdpReviewSummary;
  if (
    typeof summary.generatedAt === "string" &&
    Array.isArray(summary.items)
  ) {
    return summary;
  }
  return undefined;
}
