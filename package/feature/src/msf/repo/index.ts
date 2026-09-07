import { createPool } from "@eportfolio/db";
import type { Activity } from "../../evidence/types/index.js";
import type {
  MsfCycle,
  MsfRaterNomination,
  MsfReleaseEvent,
  MsfReport,
  MsfResponse,
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
};

export const demoMsfIds = {
  formTemplateVersionId: "10000000-0000-0000-0000-00000000000e",
} as const;

export function createMsfRepo(input: {
  reports: MsfReport[];
  releaseEvents?: MsfReleaseEvent[];
  activities: Activity[];
  cycles?: MsfCycle[];
  nominations?: MsfRaterNomination[];
  responses?: MsfResponse[];
  responseFormSubmissionIds?: string[];
  responseAnswerMetadata?: Record<string, unknown>[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async saveOpenCycle(result: {
      cycle: MsfCycle;
      nominations: MsfRaterNomination[];
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertOpenCycle(pool, result));
        if (saved) {
          upsertCycleMemory(input.cycles, result.cycle);
          input.nominations?.push(...result.nominations);
          return result.cycle;
        }
      }

      upsertCycleMemory(input.cycles, result.cycle);
      input.nominations?.push(...result.nominations);
      return result.cycle;
    },
    async cancelLatestPatientFeedbackCycle(portfolioId: string) {
      if (pool) {
        const cancelled = await ignoreDbErrors(() =>
          cancelLatestPatientFeedbackCycleInDb(pool, portfolioId),
        );
        if (cancelled) return cancelled;
      }

      const cycle = input.cycles
        ?.filter(
          (item) =>
            item.portfolioId === portfolioId &&
            item.msfType === "patient_feedback" &&
            item.status === "collecting",
        )
        .at(-1);
      if (!cycle) return undefined;

      cycle.status = "cancelled";
      for (const nomination of input.nominations ?? []) {
        if (nomination.msfCycleId === cycle.id) nomination.status = "cancelled";
      }
      return cycle;
    },
    async cancelPatientFeedbackNomination(nominationId: string) {
      if (pool) {
        const nomination = await ignoreDbErrors(() =>
          cancelPatientFeedbackNominationInDb(pool, nominationId),
        );
        if (nomination) return nomination;
      }

      const nomination = input.nominations?.find(
        (item) => item.id === nominationId,
      );
      const cycle = input.cycles?.find(
        (item) =>
          item.id === nomination?.msfCycleId &&
          item.msfType === "patient_feedback" &&
          item.status === "collecting",
      );
      if (!cycle || !nomination || nomination.status !== "invited") {
        return undefined;
      }

      nomination.status = "cancelled";
      return nomination;
    },
    async getLatestOpenPatientFeedbackCycle(portfolioId: string) {
      if (pool) {
        const cycle = await ignoreDbErrors(() =>
          selectLatestOpenPatientFeedbackCycle(pool, portfolioId),
        );
        if (cycle) return cycle;
      }

      return input.cycles
        ?.filter(
          (item) =>
            item.portfolioId === portfolioId &&
            item.msfType === "patient_feedback" &&
            item.status === "collecting",
        )
        .at(-1);
    },
    async addPatientFeedbackNomination(nomination: MsfRaterNomination) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertPatientFeedbackNomination(pool, nomination),
        );
        if (saved) return nomination;
      }

      input.nominations?.push(nomination);
      return nomination;
    },
    async updatePatientFeedbackNominationContact(inputData: {
      nominationId: string;
      raterEmail: string;
      raterName?: string;
      raterPhone?: string;
    }) {
      if (pool) {
        const nomination = await ignoreDbErrors(() =>
          updatePatientFeedbackNominationContactInDb(pool, inputData),
        );
        if (nomination) return nomination;
      }

      const nomination = input.nominations?.find(
        (item) => item.id === inputData.nominationId,
      );
      const cycle = input.cycles?.find(
        (item) =>
          item.id === nomination?.msfCycleId &&
          item.msfType === "patient_feedback" &&
          item.status === "collecting",
      );
      if (!cycle || !nomination || nomination.status !== "invited") {
        return undefined;
      }

      nomination.raterEmail = inputData.raterEmail;
      nomination.raterName = inputData.raterName;
      nomination.raterPhone = inputData.raterPhone;
      return nomination;
    },
    async listOutstandingPatientFeedbackNominations(portfolioId: string) {
      if (pool) {
        const nominations = await ignoreDbErrors(() =>
          selectOutstandingPatientFeedbackNominations(pool, portfolioId),
        );
        if (nominations) return nominations;
      }

      const now = Date.now();
      const collectingCycleIds = new Set(
        (input.cycles ?? [])
          .filter(
            (cycle) =>
              cycle.portfolioId === portfolioId &&
              cycle.msfType === "patient_feedback" &&
              cycle.status === "collecting",
          )
          .map((cycle) => cycle.id),
      );
      return (input.nominations ?? []).filter(
        (nomination) =>
          collectingCycleIds.has(nomination.msfCycleId) &&
          nomination.status === "invited" &&
          (!nomination.expiresAt || Date.parse(nomination.expiresAt) >= now),
      );
    },
    async reissuePatientFeedbackNomination(inputData: {
      nominationId: string;
      tokenHash: string;
      expiresAt: string;
    }) {
      if (pool) {
        const nomination = await ignoreDbErrors(() =>
          reissuePatientFeedbackNominationInDb(pool, inputData),
        );
        if (nomination) return nomination;
      }

      const nomination = input.nominations?.find(
        (item) => item.id === inputData.nominationId,
      );
      const cycle = input.cycles?.find(
        (item) =>
          item.id === nomination?.msfCycleId &&
          item.msfType === "patient_feedback" &&
          item.status === "collecting",
      );
      if (!cycle || !nomination || nomination.status !== "invited") {
        return undefined;
      }

      nomination.tokenHash = inputData.tokenHash;
      nomination.expiresAt = inputData.expiresAt;
      return nomination;
    },
    async findPatientFeedbackCollectionByTokenHash(tokenHash: string) {
      if (pool) {
        const collection = await ignoreDbErrors(() =>
          selectPatientFeedbackCollectionByTokenHash(pool, tokenHash),
        );
        if (collection) return collection;
      }

      const nomination = input.nominations?.find(
        (item) => item.tokenHash === tokenHash,
      );
      const cycle = input.cycles?.find(
        (item) =>
          item.id === nomination?.msfCycleId &&
          item.msfType === "patient_feedback",
      );
      if (!cycle || !nomination) return undefined;

      const responses =
        input.responses?.filter((item) => item.msfCycleId === cycle.id) ?? [];
      const responseFormSubmissionIds = responses.map((response) => {
        const index =
          input.responses?.findIndex((item) => item.id === response.id) ?? -1;
        return input.responseFormSubmissionIds?.[index] ?? "";
      });
      const responseAnswerMetadata = responses.map((response) => {
        const index =
          input.responses?.findIndex((item) => item.id === response.id) ?? -1;
        return input.responseAnswerMetadata?.[index] ?? {};
      });
      return {
        cycle,
        nomination,
        responses,
        responseFormSubmissionIds,
        responseAnswerMetadata,
      };
    },
    async saveResponse(result: {
      tenantId: string;
      cycle: MsfCycle;
      nomination: MsfRaterNomination;
      response: MsfResponse;
      responseFormSubmissionId?: string;
      answerMetadata?: Record<string, unknown>;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertResponse(pool, result));
        if (saved) return result.response;
      }

      result.nomination.status = "responded";
      result.nomination.respondedAt = result.response.submittedAt;
      input.responses?.push(result.response);
      input.responseFormSubmissionIds?.push(
        result.responseFormSubmissionId ?? result.response.formSubmissionId,
      );
      input.responseAnswerMetadata?.push(result.answerMetadata ?? {});
      return result.response;
    },
    async listReleasedReports(
      portfolioId: string,
      msfType?: MsfCycle["msfType"],
    ) {
      if (pool) {
        const reports = await ignoreDbErrors(() =>
          selectReleasedReports(pool, portfolioId, msfType),
        );
        if (reports) return reports;
      }

      return input.reports.filter((report) =>
        report.releaseStatus === "released_to_trainee" &&
        (!msfType || report.msfType === msfType)
      );
    },
    async getPortfolioDetail(portfolioId: string, msfType?: MsfCycle["msfType"]) {
      if (pool) {
        const detail = await ignoreDbErrors(() =>
          selectPortfolioDetail(pool, portfolioId, msfType),
        );
        if (detail) return detail;
      }

      const cycles = (input.cycles ?? []).filter(
        (cycle) =>
          cycle.portfolioId === portfolioId &&
          (!msfType || cycle.msfType === msfType),
      );
      const cycleIds = new Set(cycles.map((cycle) => cycle.id));
      const reports = input.reports.filter(
        (report) =>
          cycleIds.has(report.msfCycleId) && (!msfType || report.msfType === msfType),
      );
      const reportIds = new Set(reports.map((report) => report.id));
      return {
        cycles,
        nominations: (input.nominations ?? []).filter((nomination) =>
          cycleIds.has(nomination.msfCycleId),
        ),
        responses: (input.responses ?? []).filter((response) =>
          cycleIds.has(response.msfCycleId),
        ),
        reports,
        releaseEvents: (input.releaseEvents ?? []).filter((event) =>
          reportIds.has(event.msfReportId),
        ),
      };
    },
    async listReleaseEvents(msfReportId: string) {
      if (pool) {
        const events = await ignoreDbErrors(() =>
          selectReleaseEvents(pool, msfReportId),
        );
        if (events) return events;
      }

      return (input.releaseEvents ?? [])
        .filter((event) => event.msfReportId === msfReportId)
        .sort((left, right) => left.eventAt.getTime() - right.eventAt.getTime());
    },
    async saveReleasedReport(result: {
      tenantId: string;
      cycle: MsfCycle;
      nominations: MsfRaterNomination[];
      responses: MsfResponse[];
      responseFormSubmissionIds: string[];
      report: MsfReport;
      releaseEvents?: MsfReleaseEvent[];
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertReleasedReport(pool, result),
        );
        if (saved) {
          upsertCycleMemory(input.cycles, {
            ...result.cycle,
            status: "released",
            releasedAt: result.report.releasedAt ?? new Date(),
            releasedByUserId: result.report.releasedByUserId ?? result.cycle.openedByUserId,
          });
          upsertReportMemory(input.reports, result.report);
          upsertReleasedNominationsMemory(input.nominations, result);
          upsertResponsesMemory(
            input.responses,
            input.responseFormSubmissionIds,
            result,
          );
          upsertReleaseEventsMemory(input.releaseEvents, releaseEventsForResult(result));
          if (result.report.activity) upsertActivityMemory(input.activities, result.report.activity);
          return result.report;
        }
      }

      upsertCycleMemory(input.cycles, {
        ...result.cycle,
        status: "released",
        releasedAt: result.report.releasedAt ?? new Date(),
        releasedByUserId: result.report.releasedByUserId ?? result.cycle.openedByUserId,
      });
      upsertReportMemory(input.reports, result.report);
      upsertReleasedNominationsMemory(input.nominations, result);
      upsertResponsesMemory(input.responses, input.responseFormSubmissionIds, result);
      upsertReleaseEventsMemory(input.releaseEvents, releaseEventsForResult(result));
      if (result.report.activity)
        upsertActivityMemory(input.activities, result.report.activity);
      return result.report;
    },
  };
}

function upsertCycleMemory(cycles: MsfCycle[] | undefined, cycle: MsfCycle) {
  if (!cycles) return;
  const index = cycles.findIndex((item) => item.id === cycle.id);
  if (index === -1) cycles.push(cycle);
  else cycles[index] = cycle;
}

function upsertReportMemory(reports: MsfReport[], report: MsfReport) {
  const index = reports.findIndex((item) => item.id === report.id);
  if (index === -1) reports.push(report);
  else reports[index] = report;
}

function upsertReleasedNominationsMemory(
  nominations: MsfRaterNomination[] | undefined,
  result: { nominations: MsfRaterNomination[]; responses: MsfResponse[] },
) {
  if (!nominations) return;
  const responsesByNomination = new Map(
    result.responses.map((response) => [response.raterNominationId, response]),
  );

  for (const nomination of result.nominations) {
    const response = responsesByNomination.get(nomination.id);
    const releasedNomination: MsfRaterNomination = {
      ...nomination,
      status: response ? "responded" : nomination.status,
      respondedAt: response?.submittedAt ?? nomination.respondedAt,
    };
    const index = nominations.findIndex((item) => item.id === nomination.id);
    if (index === -1) nominations.push(releasedNomination);
    else nominations[index] = releasedNomination;
  }
}

function upsertResponsesMemory(
  responses: MsfResponse[] | undefined,
  responseFormSubmissionIds: string[] | undefined,
  result: { responses: MsfResponse[]; responseFormSubmissionIds: string[] },
) {
  if (!responses) return;
  for (const [index, response] of result.responses.entries()) {
    const existingIndex = responses.findIndex((item) => item.id === response.id);
    if (existingIndex === -1) {
      responses.push(response);
      responseFormSubmissionIds?.push(
        result.responseFormSubmissionIds[index] || response.formSubmissionId,
      );
    } else {
      responses[existingIndex] = response;
      if (responseFormSubmissionIds) {
        responseFormSubmissionIds[existingIndex] =
          result.responseFormSubmissionIds[index] || response.formSubmissionId;
      }
    }
  }
}

function upsertReleaseEventsMemory(
  events: MsfReleaseEvent[] | undefined,
  releaseEvents: readonly MsfReleaseEvent[],
) {
  if (!events) return;
  for (const event of releaseEvents) {
    const index = events.findIndex((item) => item.id === event.id);
    if (index === -1) events.push(event);
    else events[index] = event;
  }
}

function upsertActivityMemory(activities: Activity[], activity: Activity) {
  const index = activities.findIndex((item) => item.id === activity.id);
  if (index === -1) activities.unshift(activity);
  else activities[index] = activity;
}

function releaseEventsForResult(result: {
  cycle: MsfCycle;
  report: MsfReport;
  releaseEvents?: MsfReleaseEvent[];
}) {
  if (result.releaseEvents && result.releaseEvents.length > 0) {
    return result.releaseEvents;
  }

  return [
    {
      id: `${result.report.id}:released`,
      msfReportId: result.report.id,
      eventType: "released" as const,
      actorUserId: result.report.releasedByUserId ?? result.cycle.openedByUserId,
      eventAt: result.report.releasedAt ?? new Date(),
      metadata: {},
    },
  ];
}

async function insertOpenCycle(
  pool: QueryPool,
  result: {
    cycle: MsfCycle;
    nominations: MsfRaterNomination[];
  },
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into msf_cycles (
          id, portfolio_id, placement_id, review_period_id, msf_type,
          form_template_version_id, opened_by_user_id, opened_at,
          target_response_count, minimum_response_count, status
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        on conflict (id) do nothing
      `,
      [
        result.cycle.id,
        result.cycle.portfolioId,
        result.cycle.placementId ?? null,
        result.cycle.reviewPeriodId ?? null,
        result.cycle.msfType,
        result.cycle.formTemplateVersionId ?? demoMsfIds.formTemplateVersionId,
        result.cycle.openedByUserId,
        result.cycle.openedAt,
        result.cycle.targetResponseCount,
        result.cycle.minimumResponseCount,
        result.cycle.status,
      ],
    );

    for (const nomination of result.nominations) {
      await pool.query(
        `
          insert into msf_rater_nominations (
            id, msf_cycle_id, nominated_by_user_id, rater_user_id, rater_email,
            rater_name, rater_role_label, rater_group, token_hash, invited_at,
            status, metadata_jsonb
          )
          values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          on conflict (id) do nothing
        `,
        [
          nomination.id,
          nomination.msfCycleId,
          nomination.nominatedByUserId,
          nomination.raterUserId ?? null,
          nomination.raterEmail ?? null,
          nomination.raterName ?? null,
          nomination.raterRoleLabel ?? null,
          nomination.raterGroup,
          nomination.tokenHash,
          nomination.invitedAt ?? new Date(),
          nomination.status,
          nominationMetadata(nomination),
        ],
      );
    }

    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function selectOutstandingPatientFeedbackNominations(
  pool: QueryPool,
  portfolioId: string,
) {
  const result = await pool.query<MsfNominationCycleRow>(
    `
      select
        c.id as cycle_id, c.portfolio_id, c.placement_id, c.review_period_id,
        c.opened_by_user_id, c.msf_type, c.form_template_version_id,
        c.opened_at, c.target_response_count, c.minimum_response_count,
        c.status as cycle_status, c.closed_at, c.released_at, c.released_by_user_id,
        n.id as nomination_id, n.nominated_by_user_id, n.rater_user_id,
        n.rater_email, n.rater_name, n.rater_role_label, n.rater_group,
        n.token_hash, n.invited_at, n.responded_at, n.status as nomination_status,
        n.metadata_jsonb as nomination_metadata
      from msf_rater_nominations n
      join msf_cycles c on c.id = n.msf_cycle_id
      where c.portfolio_id = $1
        and c.msf_type = 'patient_feedback'
        and c.status = 'collecting'
        and n.status = 'invited'
        and (
          n.metadata_jsonb->>'expiresAt' is null
          or (n.metadata_jsonb->>'expiresAt')::timestamptz >= now()
        )
      order by n.invited_at
    `,
    [portfolioId],
  );

  return result.rows.map(nominationFromRow);
}

async function updatePatientFeedbackNominationContactInDb(
  pool: QueryPool,
  input: {
    nominationId: string;
    raterEmail: string;
    raterName?: string;
    raterPhone?: string;
  },
) {
  const result = await pool.query<ReissuedNominationRow>(
    `
      update msf_rater_nominations n
      set
        rater_email = $2,
        rater_name = $3,
        rater_role_label = $4,
        metadata_jsonb = coalesce(n.metadata_jsonb, '{}'::jsonb) ||
          jsonb_build_object('raterPhone', $5::text)
      from msf_cycles c
      where n.id = $1
        and c.id = n.msf_cycle_id
        and c.msf_type = 'patient_feedback'
        and c.status = 'collecting'
        and n.status = 'invited'
      returning n.id, n.msf_cycle_id, n.nominated_by_user_id, n.rater_user_id,
        n.rater_email, n.rater_name, n.rater_role_label, n.rater_group,
        n.token_hash, n.invited_at, n.responded_at, n.status, n.metadata_jsonb
    `,
    [
      input.nominationId,
      input.raterEmail,
      input.raterName ?? null,
      "Patient",
      input.raterPhone ?? null,
    ],
  );
  const row = result.rows[0];
  if (!row) return undefined;

  return {
    id: row.id,
    msfCycleId: row.msf_cycle_id,
    nominatedByUserId: row.nominated_by_user_id,
    raterUserId: row.rater_user_id ?? undefined,
    raterEmail: row.rater_email ?? undefined,
    raterName: row.rater_name ?? undefined,
    raterRoleLabel: row.rater_role_label ?? undefined,
    raterPhone: row.metadata_jsonb?.raterPhone,
    raterGroup: row.rater_group,
    tokenHash: row.token_hash,
    invitedAt: row.invited_at ? new Date(row.invited_at) : undefined,
    respondedAt: row.responded_at ? new Date(row.responded_at) : undefined,
    expiresAt: row.metadata_jsonb?.expiresAt,
    status: row.status,
  };
}

async function selectLatestOpenPatientFeedbackCycle(
  pool: QueryPool,
  portfolioId: string,
) {
  const result = await pool.query<MsfCycleRow>(
    `
      select id, portfolio_id, placement_id, review_period_id, opened_by_user_id,
        msf_type, form_template_version_id, opened_at, target_response_count,
        minimum_response_count, status, closed_at, released_at, released_by_user_id
      from msf_cycles
      where portfolio_id = $1
        and msf_type = 'patient_feedback'
        and status = 'collecting'
      order by opened_at desc
      limit 1
    `,
    [portfolioId],
  );
  const row = result.rows[0];
  if (!row) return undefined;

  return cycleFromRow(row);
}

async function insertPatientFeedbackNomination(
  pool: QueryPool,
  nomination: MsfRaterNomination,
) {
  await pool.query(
    `
      insert into msf_rater_nominations (
        id, msf_cycle_id, nominated_by_user_id, rater_user_id, rater_email,
        rater_name, rater_role_label, rater_group, token_hash, invited_at,
        status, metadata_jsonb
      )
      select $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12
      from msf_cycles c
      where c.id = $2
        and c.msf_type = 'patient_feedback'
        and c.status = 'collecting'
      on conflict (id) do nothing
    `,
    [
      nomination.id,
      nomination.msfCycleId,
      nomination.nominatedByUserId,
      nomination.raterUserId ?? null,
      nomination.raterEmail ?? null,
      nomination.raterName ?? null,
      nomination.raterRoleLabel ?? null,
      nomination.raterGroup,
      nomination.tokenHash,
      nomination.invitedAt ?? new Date(),
      nomination.status,
      nominationMetadata(nomination),
    ],
  );

  return true;
}

async function cancelPatientFeedbackNominationInDb(
  pool: QueryPool,
  nominationId: string,
) {
  const result = await pool.query<ReissuedNominationRow>(
    `
      update msf_rater_nominations n
      set status = 'cancelled'
      from msf_cycles c
      where n.id = $1
        and c.id = n.msf_cycle_id
        and c.msf_type = 'patient_feedback'
        and c.status = 'collecting'
        and n.status = 'invited'
      returning n.id, n.msf_cycle_id, n.nominated_by_user_id, n.rater_user_id,
        n.rater_email, n.rater_name, n.rater_role_label, n.rater_group,
        n.token_hash, n.invited_at, n.responded_at, n.status, n.metadata_jsonb
    `,
    [nominationId],
  );
  const row = result.rows[0];
  if (!row) return undefined;

  return {
    ...nominationFromReissuedRow(row),
  };
}

async function reissuePatientFeedbackNominationInDb(
  pool: QueryPool,
  input: { nominationId: string; tokenHash: string; expiresAt: string },
) {
  const result = await pool.query<ReissuedNominationRow>(
    `
      update msf_rater_nominations n
      set
        token_hash = $2,
        metadata_jsonb = coalesce(n.metadata_jsonb, '{}'::jsonb) ||
          jsonb_build_object('expiresAt', $3::text),
        status = 'invited',
        invited_at = now()
      from msf_cycles c
      where n.id = $1
        and c.id = n.msf_cycle_id
        and c.msf_type = 'patient_feedback'
        and c.status = 'collecting'
        and n.status = 'invited'
      returning n.id, n.msf_cycle_id, n.nominated_by_user_id, n.rater_user_id,
        n.rater_email, n.rater_name, n.rater_role_label, n.rater_group,
        n.token_hash, n.invited_at, n.responded_at, n.status, n.metadata_jsonb
    `,
    [input.nominationId, input.tokenHash, input.expiresAt],
  );
  const row = result.rows[0];
  if (!row) return undefined;

  return {
    ...nominationFromReissuedRow(row),
  };
}

async function cancelLatestPatientFeedbackCycleInDb(
  pool: QueryPool,
  portfolioId: string,
) {
  await pool.query("begin");
  try {
    const result = await pool.query<{ id: string }>(
      `
        select id
        from msf_cycles
        where portfolio_id = $1
          and msf_type = 'patient_feedback'
          and status = 'collecting'
        order by opened_at desc
        limit 1
      `,
      [portfolioId],
    );
    const cycleId = result.rows[0]?.id;
    if (!cycleId) {
      await pool.query("rollback");
      return undefined;
    }

    await pool.query(
      `
        update msf_cycles
        set status = 'cancelled', closed_at = now()
        where id = $1
      `,
      [cycleId],
    );
    await pool.query(
      `
        update msf_rater_nominations
        set status = 'cancelled'
        where msf_cycle_id = $1 and status <> 'responded'
      `,
      [cycleId],
    );
    await pool.query("commit");
    return { id: cycleId };
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function selectPatientFeedbackCollectionByTokenHash(
  pool: QueryPool,
  tokenHash: string,
) {
  const nominationResult = await pool.query<MsfNominationCycleRow>(
    `
      select
        c.id as cycle_id, c.portfolio_id, c.placement_id, c.review_period_id,
        c.opened_by_user_id, c.msf_type, c.form_template_version_id,
        c.opened_at, c.target_response_count, c.minimum_response_count,
        c.status as cycle_status, c.closed_at, c.released_at, c.released_by_user_id,
        n.id as nomination_id, n.nominated_by_user_id, n.rater_user_id,
        n.rater_email, n.rater_name, n.rater_role_label, n.rater_group,
        n.token_hash, n.invited_at, n.responded_at, n.status as nomination_status,
        n.metadata_jsonb as nomination_metadata
      from msf_rater_nominations n
      join msf_cycles c on c.id = n.msf_cycle_id
      where n.token_hash = $1 and c.msf_type = 'patient_feedback'
      limit 1
    `,
    [tokenHash],
  );
  const row = nominationResult.rows[0];
  if (!row) return undefined;

  const responseResult = await pool.query<MsfResponseRow>(
    `
      select r.id, r.msf_cycle_id, r.rater_nomination_id, r.form_submission_id,
        r.is_self_assessment, r.anonymity_group_key, r.submitted_at,
        r.included_in_report, f.metadata_jsonb
      from msf_responses r
      join form_submissions f on f.id = r.form_submission_id
      where r.msf_cycle_id = $1
      order by r.submitted_at
    `,
    [row.cycle_id],
  );

  return {
    cycle: cycleFromNominationRow(row),
    nomination: nominationFromRow(row),
    responses: responseResult.rows.map(responseFromRow),
    responseFormSubmissionIds: responseResult.rows.map(
      (response) => response.form_submission_id,
    ),
    responseAnswerMetadata: responseResult.rows.map(
      (response) => response.metadata_jsonb ?? {},
    ),
  };
}

async function insertResponse(
  pool: QueryPool,
  result: {
    tenantId: string;
    cycle: MsfCycle;
    nomination: MsfRaterNomination;
    response: MsfResponse;
    responseFormSubmissionId?: string;
    answerMetadata?: Record<string, unknown>;
  },
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into form_submissions (
          id, tenant_id, form_template_version_id, portfolio_id, subject_user_id,
          completed_by_user_id, status, submitted_at, locked_at, metadata_jsonb
        )
        values ($1, $2, $3, $4, $5, null, 'locked', $6, $6, $7)
        on conflict (id) do nothing
      `,
      [
        result.responseFormSubmissionId ?? result.response.formSubmissionId,
        result.tenantId,
        demoMsfIds.formTemplateVersionId,
        result.cycle.portfolioId,
        result.cycle.traineeUserId,
        result.response.submittedAt,
        result.answerMetadata ?? {},
      ],
    );
    await pool.query(
      `
        insert into msf_responses (
          id, msf_cycle_id, rater_nomination_id, form_submission_id,
          is_self_assessment, anonymity_group_key, submitted_at,
          included_in_report
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8)
        on conflict (rater_nomination_id) do nothing
      `,
      [
        result.response.id,
        result.response.msfCycleId,
        result.response.raterNominationId,
        result.responseFormSubmissionId ?? result.response.formSubmissionId,
        result.response.isSelfAssessment,
        result.response.anonymityGroupKey,
        result.response.submittedAt,
        result.response.includedInReport,
      ],
    );
    await pool.query(
      `
        update msf_rater_nominations
        set status = 'responded', responded_at = $2
        where id = $1
      `,
      [result.nomination.id, result.response.submittedAt],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function selectReleasedReports(
  pool: QueryPool,
  portfolioId: string,
  msfType?: MsfCycle["msfType"],
) {
  const result = await pool.query<MsfReportRow>(
    `
      select r.id, r.msf_cycle_id, c.msf_type, r.generated_at,
        r.response_count, r.report_jsonb, r.narrative_summary,
        r.release_status, r.released_by_user_id, r.released_at
      from msf_reports r
      join msf_cycles c on c.id = r.msf_cycle_id
      where c.portfolio_id = $1
        and r.release_status = 'released_to_trainee'
        and ($2::text is null or c.msf_type = $2)
      order by r.released_at desc
    `,
    [portfolioId, msfType ?? null],
  );

  return result.rows.map(reportFromRow);
}

async function selectPortfolioDetail(
  pool: QueryPool,
  portfolioId: string,
  msfType?: MsfCycle["msfType"],
) {
  const [cycles, nominations, responses, reports, releaseEvents] =
    await Promise.all([
      selectPortfolioCycles(pool, portfolioId, msfType),
      selectPortfolioNominations(pool, portfolioId, msfType),
      selectPortfolioResponses(pool, portfolioId, msfType),
      selectPortfolioReports(pool, portfolioId, msfType),
      selectPortfolioReleaseEvents(pool, portfolioId, msfType),
    ]);

  return { cycles, nominations, responses, reports, releaseEvents };
}

async function selectPortfolioCycles(
  pool: QueryPool,
  portfolioId: string,
  msfType?: MsfCycle["msfType"],
) {
  const result = await pool.query<MsfCycleRow>(
    `
      select id, portfolio_id, placement_id, review_period_id,
        opened_by_user_id, msf_type, form_template_version_id, opened_at,
        target_response_count, minimum_response_count, status,
        closed_at, released_at, released_by_user_id
      from msf_cycles
      where portfolio_id = $1 and ($2::text is null or msf_type = $2)
      order by opened_at desc
    `,
    [portfolioId, msfType ?? null],
  );

  return result.rows.map(cycleFromRow);
}

async function selectPortfolioNominations(
  pool: QueryPool,
  portfolioId: string,
  msfType?: MsfCycle["msfType"],
) {
  const result = await pool.query<MsfNominationCycleRow>(
    `
      select
        c.id as cycle_id, c.portfolio_id, c.placement_id, c.review_period_id,
        c.opened_by_user_id, c.msf_type, c.form_template_version_id,
        c.opened_at, c.target_response_count, c.minimum_response_count,
        c.status as cycle_status, c.closed_at, c.released_at, c.released_by_user_id,
        n.id as nomination_id, n.nominated_by_user_id, n.rater_user_id,
        n.rater_email, n.rater_name, n.rater_role_label, n.rater_group,
        n.token_hash, n.invited_at, n.responded_at, n.status as nomination_status,
        n.metadata_jsonb as nomination_metadata
      from msf_rater_nominations n
      join msf_cycles c on c.id = n.msf_cycle_id
      where c.portfolio_id = $1 and ($2::text is null or c.msf_type = $2)
      order by n.invited_at
    `,
    [portfolioId, msfType ?? null],
  );

  return result.rows.map(nominationFromRow);
}

async function selectPortfolioResponses(
  pool: QueryPool,
  portfolioId: string,
  msfType?: MsfCycle["msfType"],
) {
  const result = await pool.query<MsfResponseRow>(
    `
      select r.id, r.msf_cycle_id, r.rater_nomination_id, r.form_submission_id,
        r.is_self_assessment, r.anonymity_group_key, r.submitted_at,
        r.included_in_report, f.metadata_jsonb
      from msf_responses r
      join msf_cycles c on c.id = r.msf_cycle_id
      left join form_submissions f on f.id = r.form_submission_id
      where c.portfolio_id = $1 and ($2::text is null or c.msf_type = $2)
      order by r.submitted_at
    `,
    [portfolioId, msfType ?? null],
  );

  return result.rows.map(responseFromRow);
}

async function selectPortfolioReports(
  pool: QueryPool,
  portfolioId: string,
  msfType?: MsfCycle["msfType"],
) {
  const result = await pool.query<MsfReportRow>(
    `
      select r.id, r.msf_cycle_id, c.msf_type, r.generated_at,
        r.response_count, r.report_jsonb, r.narrative_summary,
        r.release_status, r.released_by_user_id, r.released_at
      from msf_reports r
      join msf_cycles c on c.id = r.msf_cycle_id
      where c.portfolio_id = $1 and ($2::text is null or c.msf_type = $2)
      order by r.generated_at desc
    `,
    [portfolioId, msfType ?? null],
  );

  return result.rows.map(reportFromRow);
}

async function selectPortfolioReleaseEvents(
  pool: QueryPool,
  portfolioId: string,
  msfType?: MsfCycle["msfType"],
) {
  const result = await pool.query<MsfReleaseEventRow>(
    `
      select e.id, e.msf_report_id, e.event_type, e.actor_user_id, e.event_at,
        e.reason, e.metadata_jsonb
      from msf_release_events e
      join msf_reports r on r.id = e.msf_report_id
      join msf_cycles c on c.id = r.msf_cycle_id
      where c.portfolio_id = $1
        and ($2::text is null or c.msf_type = $2)
        and e.deleted_at is null
      order by e.event_at, e.created_at
    `,
    [portfolioId, msfType ?? null],
  );

  return result.rows.map(releaseEventFromRow);
}

async function selectReleaseEvents(pool: QueryPool, msfReportId: string) {
  const result = await pool.query<MsfReleaseEventRow>(
    `
      select id, msf_report_id, event_type, actor_user_id, event_at,
        reason, metadata_jsonb
      from msf_release_events
      where msf_report_id = $1 and deleted_at is null
      order by event_at, created_at
    `,
    [msfReportId],
  );

  return result.rows.map(releaseEventFromRow);
}

async function insertReleasedReport(
  pool: QueryPool,
  result: {
    tenantId: string;
    cycle: MsfCycle;
    nominations: MsfRaterNomination[];
    responses: MsfResponse[];
    responseFormSubmissionIds: string[];
    report: MsfReport;
    releaseEvents?: MsfReleaseEvent[];
  },
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into msf_cycles (
          id, portfolio_id, placement_id, review_period_id, msf_type,
          form_template_version_id, opened_by_user_id, opened_at,
          target_response_count, minimum_response_count, status, released_at, released_by_user_id
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'released', now(), $7)
        on conflict (id) do update set
          status = 'released',
          released_at = now(),
          released_by_user_id = $7
      `,
      [
        result.cycle.id,
        result.cycle.portfolioId,
        result.cycle.placementId ?? null,
        result.cycle.reviewPeriodId ?? null,
        result.cycle.msfType,
        result.cycle.formTemplateVersionId ?? demoMsfIds.formTemplateVersionId,
        result.cycle.openedByUserId,
        result.cycle.openedAt,
        result.cycle.targetResponseCount,
        result.cycle.minimumResponseCount,
      ],
    );

    for (const nomination of result.nominations) {
      await pool.query(
        `
          insert into msf_rater_nominations (
            id, msf_cycle_id, nominated_by_user_id, rater_user_id, rater_email,
            rater_name, rater_role_label, rater_group, token_hash, invited_at,
            responded_at, status
          )
          values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, now(), 'responded')
          on conflict (id) do update set
            status = 'responded',
            responded_at = now()
        `,
        [
          nomination.id,
          nomination.msfCycleId,
          nomination.nominatedByUserId,
          nomination.raterUserId ?? null,
          nomination.raterEmail ?? null,
          nomination.raterName ?? null,
          nomination.raterRoleLabel ?? null,
          nomination.raterGroup,
          nomination.tokenHash,
          nomination.invitedAt ?? new Date(),
        ],
      );
    }

    for (const [index, response] of result.responses.entries()) {
      const formSubmissionId =
        result.responseFormSubmissionIds[index] || response.formSubmissionId;
      await pool.query(
        `
          insert into form_submissions (
            id, tenant_id, form_template_version_id, portfolio_id, subject_user_id,
            completed_by_user_id, status, submitted_at, locked_at
          )
          values ($1, $2, $3, $4, $5, null, 'locked', $6, $6)
          on conflict (id) do nothing
        `,
        [
          formSubmissionId,
          result.tenantId,
          demoMsfIds.formTemplateVersionId,
          result.cycle.portfolioId,
          result.cycle.traineeUserId,
          response.submittedAt,
        ],
      );
      await pool.query(
        `
          insert into msf_responses (
            id, msf_cycle_id, rater_nomination_id, form_submission_id,
            is_self_assessment, anonymity_group_key, submitted_at,
            included_in_report
          )
          values ($1, $2, $3, $4, $5, $6, $7, $8)
          on conflict (rater_nomination_id) do nothing
        `,
        [
          response.id,
          response.msfCycleId,
          response.raterNominationId,
          formSubmissionId,
          response.isSelfAssessment,
          response.anonymityGroupKey,
          response.submittedAt,
          response.includedInReport,
        ],
      );
    }

    if (result.report.activity) {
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
          result.report.activity.id,
          result.report.activity.tenantId,
          result.report.activity.portfolioId,
          result.report.activity.creatorUserId,
          result.report.activity.ownerUserId,
          result.report.activity.activityType,
          result.report.activity.title,
          result.report.activity.summary ?? null,
          result.report.activity.body,
          result.report.activity.visibility,
          result.report.activity.submissionStatus,
          {
            tagIds: result.report.activity.tagIds,
            fileIds: result.report.activity.fileIds,
            curriculumNodeIds: result.report.activity.curriculumNodeIds,
          },
        ],
      );
    }

    await pool.query(
      `
        insert into msf_reports (
          id, msf_cycle_id, activity_id, response_count, report_jsonb,
          narrative_summary, release_status, released_by_user_id, released_at
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        on conflict (id) do nothing
      `,
      [
        result.report.id,
        result.report.msfCycleId,
        result.report.activity?.id ?? null,
        result.report.responseCount,
        result.report.report,
        result.report.narrativeSummary,
        result.report.releaseStatus,
        result.report.releasedByUserId ?? result.cycle.openedByUserId,
        result.report.releasedAt ?? new Date(),
      ],
    );
    for (const event of releaseEventsForResult(result)) {
      await insertReleaseEvent(pool, event);
    }
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function insertReleaseEvent(pool: QueryPool, event: MsfReleaseEvent) {
  await pool.query(
    `
      insert into msf_release_events (
        id, msf_report_id, event_type, actor_user_id, event_at, reason,
        metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7::jsonb)
      on conflict (id) do nothing
    `,
    [
      event.id,
      event.msfReportId,
      event.eventType,
      event.actorUserId ?? null,
      event.eventAt,
      event.reason ?? null,
      event.metadata,
    ],
  );

  return true;
}

async function ignoreDbErrors<T>(operation: () => Promise<T>) {
  try {
    return await operation();
  } catch {
    return undefined;
  }
}

type MsfReportRow = {
  id: string;
  msf_cycle_id: string;
  msf_type: MsfCycle["msfType"];
  generated_at: Date | string;
  response_count: number;
  report_jsonb: Record<string, unknown>;
  narrative_summary: string;
  release_status: MsfReport["releaseStatus"];
  released_by_user_id: string | null;
  released_at: Date | string | null;
};

type MsfReleaseEventRow = {
  id: string;
  msf_report_id: string;
  event_type: MsfReleaseEvent["eventType"];
  actor_user_id: string | null;
  event_at: Date | string;
  reason: string | null;
  metadata_jsonb: Record<string, unknown>;
};

type MsfNominationCycleRow = {
  cycle_id: string;
  portfolio_id: string;
  placement_id: string | null;
  review_period_id: string | null;
  opened_by_user_id: string;
  msf_type: MsfCycle["msfType"];
  form_template_version_id: string | null;
  opened_at: Date | string;
  target_response_count: number;
  minimum_response_count: number;
  cycle_status: MsfCycle["status"];
  closed_at: Date | string | null;
  released_at: Date | string | null;
  released_by_user_id: string | null;
  nomination_id: string;
  nominated_by_user_id: string;
  rater_user_id: string | null;
  rater_email: string | null;
  rater_name: string | null;
  rater_role_label: string | null;
  rater_group: string;
  token_hash: string;
  invited_at: Date | string | null;
  responded_at: Date | string | null;
  nomination_status: MsfRaterNomination["status"];
  nomination_metadata?: { expiresAt?: string; raterPhone?: string };
};

type MsfCycleRow = {
  id: string;
  portfolio_id: string;
  placement_id: string | null;
  review_period_id: string | null;
  opened_by_user_id: string;
  msf_type: MsfCycle["msfType"];
  form_template_version_id: string | null;
  opened_at: Date | string;
  target_response_count: number;
  minimum_response_count: number;
  status: MsfCycle["status"];
  closed_at: Date | string | null;
  released_at: Date | string | null;
  released_by_user_id: string | null;
};

type MsfResponseRow = {
  id: string;
  msf_cycle_id: string;
  rater_nomination_id: string;
  form_submission_id: string;
  is_self_assessment: boolean;
  anonymity_group_key: string;
  submitted_at: Date | string;
  included_in_report: boolean;
  metadata_jsonb?: Record<string, unknown>;
};

type ReissuedNominationRow = {
  id: string;
  msf_cycle_id: string;
  nominated_by_user_id: string;
  rater_user_id: string | null;
  rater_email: string | null;
  rater_name: string | null;
  rater_role_label: string | null;
  rater_group: string;
  token_hash: string;
  invited_at: Date | string | null;
  responded_at: Date | string | null;
  status: MsfRaterNomination["status"];
  metadata_jsonb?: { expiresAt?: string; raterPhone?: string };
};

function reportFromRow(row: MsfReportRow): MsfReport {
  return {
    id: row.id,
    msfCycleId: row.msf_cycle_id,
    msfType: row.msf_type,
    generatedAt: row.generated_at instanceof Date ? row.generated_at : new Date(row.generated_at),
    responseCount: Number(row.response_count),
    report: row.report_jsonb,
    narrativeSummary: row.narrative_summary,
    releaseStatus: row.release_status,
    releasedByUserId: row.released_by_user_id ?? undefined,
    releasedAt: row.released_at ? new Date(row.released_at) : undefined,
  };
}

function releaseEventFromRow(row: MsfReleaseEventRow): MsfReleaseEvent {
  return {
    id: row.id,
    msfReportId: row.msf_report_id,
    eventType: row.event_type,
    actorUserId: row.actor_user_id ?? undefined,
    eventAt: row.event_at instanceof Date ? row.event_at : new Date(row.event_at),
    reason: row.reason ?? undefined,
    metadata: row.metadata_jsonb,
  };
}

function cycleFromNominationRow(row: MsfNominationCycleRow): MsfCycle {
  return {
    id: row.cycle_id,
    portfolioId: row.portfolio_id,
    traineeUserId: row.opened_by_user_id,
    placementId: row.placement_id ?? undefined,
    reviewPeriodId: row.review_period_id ?? undefined,
    msfType: row.msf_type,
    formTemplateVersionId: row.form_template_version_id ?? undefined,
    openedByUserId: row.opened_by_user_id,
    openedAt: row.opened_at instanceof Date ? row.opened_at : new Date(row.opened_at),
    targetResponseCount: Number(row.target_response_count),
    minimumResponseCount: Number(row.minimum_response_count),
    status: row.cycle_status,
    closedAt: row.closed_at ? new Date(row.closed_at) : undefined,
    releasedAt: row.released_at ? new Date(row.released_at) : undefined,
    releasedByUserId: row.released_by_user_id ?? undefined,
  };
}

function cycleFromRow(row: MsfCycleRow): MsfCycle {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    traineeUserId: row.opened_by_user_id,
    placementId: row.placement_id ?? undefined,
    reviewPeriodId: row.review_period_id ?? undefined,
    msfType: row.msf_type,
    formTemplateVersionId: row.form_template_version_id ?? undefined,
    openedByUserId: row.opened_by_user_id,
    openedAt: row.opened_at instanceof Date ? row.opened_at : new Date(row.opened_at),
    targetResponseCount: Number(row.target_response_count),
    minimumResponseCount: Number(row.minimum_response_count),
    status: row.status,
    closedAt: row.closed_at ? new Date(row.closed_at) : undefined,
    releasedAt: row.released_at ? new Date(row.released_at) : undefined,
    releasedByUserId: row.released_by_user_id ?? undefined,
  };
}

function nominationFromRow(row: MsfNominationCycleRow): MsfRaterNomination {
  return {
    id: row.nomination_id,
    msfCycleId: row.cycle_id,
    nominatedByUserId: row.nominated_by_user_id,
    raterUserId: row.rater_user_id ?? undefined,
    raterEmail: row.rater_email ?? undefined,
    raterName: row.rater_name ?? undefined,
    raterRoleLabel: row.rater_role_label ?? undefined,
    raterPhone: row.nomination_metadata?.raterPhone,
    raterGroup: row.rater_group,
    tokenHash: row.token_hash,
    invitedAt: row.invited_at ? new Date(row.invited_at) : undefined,
    respondedAt: row.responded_at ? new Date(row.responded_at) : undefined,
    expiresAt: row.nomination_metadata?.expiresAt,
    status: row.nomination_status,
  };
}

function nominationFromReissuedRow(row: ReissuedNominationRow): MsfRaterNomination {
  return {
    id: row.id,
    msfCycleId: row.msf_cycle_id,
    nominatedByUserId: row.nominated_by_user_id,
    raterUserId: row.rater_user_id ?? undefined,
    raterEmail: row.rater_email ?? undefined,
    raterName: row.rater_name ?? undefined,
    raterRoleLabel: row.rater_role_label ?? undefined,
    raterPhone: row.metadata_jsonb?.raterPhone,
    raterGroup: row.rater_group,
    tokenHash: row.token_hash,
    invitedAt: row.invited_at ? new Date(row.invited_at) : undefined,
    respondedAt: row.responded_at ? new Date(row.responded_at) : undefined,
    expiresAt: row.metadata_jsonb?.expiresAt,
    status: row.status,
  };
}

function nominationMetadata(nomination: MsfRaterNomination) {
  return {
    expiresAt: nomination.expiresAt,
    raterPhone: nomination.raterPhone,
  };
}

function responseFromRow(row: MsfResponseRow): MsfResponse {
  return {
    id: row.id,
    msfCycleId: row.msf_cycle_id,
    raterNominationId: row.rater_nomination_id,
    formSubmissionId: row.form_submission_id,
    isSelfAssessment: row.is_self_assessment,
    anonymityGroupKey: row.anonymity_group_key,
    submittedAt: row.submitted_at instanceof Date ? row.submitted_at : new Date(row.submitted_at),
    includedInReport: row.included_in_report,
  };
}
