import { createHash, randomUUID } from "node:crypto";
import { createPool } from "@eportfolio/db";
import type {
  AiAuditEvent,
  AiAuditReadEvent,
  AiJobView,
  AiPolicyGovernanceView,
  AiPurpose,
  AiSuggestion,
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
};

export const demoAiIds = {
  policyId: "10000000-0000-0000-0000-000000000011",
  modelProfileId: "10000000-0000-0000-0000-000000000012",
  promptTemplateId: "10000000-0000-0000-0000-000000000013",
} as const;

export function createAiAssistRepo(input: {
  suggestions: AiSuggestion[];
  databaseUrl?: string;
  organisationId?: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const runtimeOrganisationId = input.organisationId;
  const runtimeClientMetadata = {
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  };
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;
  const auditEvents: AiAuditEvent[] = [];
  const auditReadEvents: AiAuditReadEvent[] = [];
  const jobs: AiJobView[] = [];
  const modelRuns: AiModelRunView[] = [];
  const usageLedger: AiUsageLedgerView[] = [];
  const evidenceSummaries: AiEvidenceSummaryView[] = [];
  const redactionFindings: AiRedactionFindingView[] = [];

  return {
    async listGovernance(portfolioId: string) {
      if (pool) {
        const governance = await ignoreDbErrors(() =>
          selectGovernance(pool, portfolioId),
        );
        if (governance) return governance;
      }

      return {
        suggestions: input.suggestions.filter(
          (suggestion) => suggestion.portfolioId === portfolioId,
        ),
        jobs,
        modelRuns,
        auditEvents,
        auditReadEvents,
        usageLedger,
        evidenceSummaries,
        redactionFindings,
      };
    },
    async getPolicyGovernance() {
      if (pool) {
        const governance = await ignoreDbErrors(() => selectPolicyGovernance(pool));
        if (governance) return governance;
      }

      return createDemoPolicyGovernanceView();
    },
    async recordGovernanceRead(input: {
      actorUserId: string;
      portfolioId: string;
      reason: string;
      ipAddress?: string;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertAuditRead(pool, input));
        if (saved) return saved;
      }

      const event: AiAuditReadEvent = {
        id: randomUUID(),
        actorUserId: input.actorUserId,
        resourceType: "ai_governance",
        resourceId: input.portfolioId,
        portfolioId: input.portfolioId,
        reason: input.reason,
        ipAddress: input.ipAddress ?? runtimeClientMetadata.ipAddress,
        occurredAt: new Date().toISOString(),
      };
      auditReadEvents.unshift(event);
      return event;
    },
    async saveCreated(result: {
      suggestion: AiSuggestion;
      auditEvent: AiAuditEvent;
      actorUserId: string;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertCreated(pool, result, runtimeClientMetadata),
        );
        if (saved) return result;
      }

      input.suggestions.push(result.suggestion);
      auditEvents.push(
        auditEventWithContext(
          result.auditEvent,
          result.suggestion.portfolioId,
          runtimeOrganisationId,
          runtimeClientMetadata,
        ),
      );
      jobs.push(createJobView(result));
      modelRuns.push(createSuggestionModelRunView(result.suggestion));
      usageLedger.push(createUsageLedgerView(result));
      return result;
    },
    async findSuggestion(id: string) {
      if (pool) {
        const suggestion = await ignoreDbErrors(() =>
          selectSuggestion(pool, id),
        );
        if (suggestion) return suggestion;
      }

      return input.suggestions.find((item) => item.id === id);
    },
    async saveReviewed(result: {
      suggestion: AiSuggestion;
      auditEvent: AiAuditEvent;
      actorUserId: string;
    }) {
      const reviewedResult = withSuggestionReviewMetadata(result);
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          updateReviewed(pool, reviewedResult, runtimeClientMetadata),
        );
        if (saved) return reviewedResult;
      }

      const suggestion = input.suggestions.find(
        (item) => item.id === reviewedResult.suggestion.id,
      );
      if (suggestion) Object.assign(suggestion, reviewedResult.suggestion);
      auditEvents.push(
        auditEventWithContext(
          reviewedResult.auditEvent,
          reviewedResult.suggestion.portfolioId,
          runtimeOrganisationId,
          runtimeClientMetadata,
        ),
      );
      return reviewedResult;
    },
    async saveSuggestionUpdate(suggestion: AiSuggestion) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          updateSuggestionPayload(pool, suggestion),
        );
        if (saved) return suggestion;
      }

      const existing = input.suggestions.find((item) => item.id === suggestion.id);
      if (existing) Object.assign(existing, suggestion);
      return suggestion;
    },
    async saveEvidenceSummary(input: AiEvidenceSummaryInput) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertEvidenceSummary(pool, input),
        );
        if (saved) return saved;
      }

      const summary = evidenceSummaryFromInput(input);
      evidenceSummaries.push(summary);
      return summary;
    },
    async saveRedactionScan(input: AiRedactionScanInput) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertRedactionScan(pool, input, runtimeClientMetadata),
        );
        if (saved) return saved;
      }

      const result = redactionScanFromInput(input);
      redactionFindings.push(result.finding);
      jobs.push(createRedactionJobView(input));
      modelRuns.push(createRedactionModelRunView(input));
      usageLedger.push({
        userId: input.actorUserId,
        purpose: "redaction",
        ...usageForPurpose("redaction"),
      });
      auditEvents.push(
        auditEventWithContext(
          result.auditEvent,
          input.portfolioId,
          runtimeOrganisationId,
          runtimeClientMetadata,
        ),
      );
      return result;
    },
    async reviewRedactionFinding(input: AiRedactionFindingReviewInput) {
      if (pool) {
        const reviewed = await ignoreDbErrors(() =>
          updateRedactionFindingReview(pool, input),
        );
        if (reviewed) return reviewed;
      }

      const finding = redactionFindings.find((item) => item.id === input.id);
      if (!finding || finding.status !== "open") return undefined;
      Object.assign(finding, {
        status: input.status,
        reviewedByUserId: input.reviewedByUserId,
        reviewedAt: new Date().toISOString(),
      });
      return finding;
    },
  };
}

async function selectGovernance(pool: QueryPool, portfolioId: string) {
  const [
    suggestions,
    jobs,
    modelRuns,
    auditEvents,
    usageLedger,
    evidenceSummaries,
    redactionFindings,
    auditReadEvents,
  ] = await Promise.all([
      pool.query<AiSuggestionRow>(
        `
          select id, portfolio_id, resource_type, resource_id, suggestion_type,
                 suggestion_jsonb, confidence, status, reviewed_by_user_id,
                 reviewed_at
          from ai_suggestions
          where portfolio_id = $1
          order by created_at desc
        `,
        [portfolioId],
      ),
      pool.query<AiJobRow>(
        `
          select id, requested_by_user_id, purpose, input_resource_type,
                 input_resource_id, status, started_at, completed_at,
                 error_message
          from ai_jobs
          where portfolio_id = $1
          order by started_at desc nulls last, created_at desc
        `,
        [portfolioId],
      ),
      pool.query<AiModelRunRow>(
        `
          select r.model_provider, r.model_name, r.prompt_version,
                 r.input_hash, r.output_hash, r.token_input_count,
                 r.token_output_count, r.estimated_cost, r.latency_ms,
                 r.created_at, s.id as suggestion_id
          from ai_model_runs r
          join ai_jobs j on j.id = r.ai_job_id
          left join ai_suggestions s on s.ai_job_id = j.id
          where j.portfolio_id = $1
          order by r.created_at desc
        `,
        [portfolioId],
      ),
      pool.query<AiAuditEventRow>(
        `
          select actor_user_id, actor_role_key, action, resource_type, resource_id,
                 portfolio_id, organisation_id, request_id, ip_address,
                 user_agent, before_jsonb, after_jsonb, occurred_at
          from audit_events
          where tenant_id = (select tenant_id from portfolios where id = $1)
            and source_system = 'ai-assist'
            and action in ('ai_run', 'ai_accept', 'ai_reject')
          order by occurred_at desc
        `,
        [portfolioId],
      ),
      pool.query<AiUsageLedgerRow>(
        `
          select l.user_id, l.purpose, l.token_count, l.estimated_cost,
                 l.billable, s.id as suggestion_id
          from ai_usage_ledger l
          join ai_jobs j on j.id = l.ai_job_id
          left join ai_suggestions s on s.ai_job_id = j.id
          where j.portfolio_id = $1
          order by l.created_at desc
        `,
        [portfolioId],
      ),
      pool.query<AiEvidenceSummaryRow>(
        `
          select id, portfolio_id, review_period_id, summary_type, summary_text,
                 cited_activity_ids, cited_form_submission_ids, status,
                 metadata_jsonb
          from ai_evidence_summaries
          where portfolio_id = $1
          order by created_at desc
        `,
        [portfolioId],
      ),
      pool.query<AiRedactionFindingRow>(
        `
          select f.id, f.activity_id, f.finding_type, f.severity,
                 f.text_span_hash, f.suggested_replacement, f.status,
                 f.reviewed_by_user_id, f.reviewed_at
          from ai_redaction_findings f
          join ai_jobs j on j.id = f.ai_job_id
          where j.portfolio_id = $1
          order by f.created_at desc
        `,
        [portfolioId],
      ),
      pool.query<AiAuditReadEventRow>(
        `
          select id, actor_user_id, resource_type, resource_id, portfolio_id,
                 after_jsonb ->> 'reason' as reason, ip_address, occurred_at
          from audit_events
          where portfolio_id = $1
            and resource_type = 'ai_governance'
            and action = 'ai_governance_read'
          order by occurred_at desc
        `,
        [portfolioId],
      ),
    ]);

  return {
    suggestions: suggestions.rows.map(aiSuggestionFromRow),
    jobs: jobs.rows.map(aiJobFromRow),
    modelRuns: modelRuns.rows.map(modelRunFromRow),
    auditEvents: auditEvents.rows.map(aiAuditEventFromRow),
    usageLedger: usageLedger.rows.map(aiUsageLedgerFromRow),
    evidenceSummaries: evidenceSummaries.rows.map(aiEvidenceSummaryFromRow),
    redactionFindings: redactionFindings.rows.map(aiRedactionFindingFromRow),
    auditReadEvents: auditReadEvents.rows.map(aiAuditReadEventFromRow),
  };
}

async function selectPolicyGovernance(
  pool: QueryPool,
): Promise<AiPolicyGovernanceView | undefined> {
  const [policy, modelProfile, promptTemplate] = await Promise.all([
    pool.query<AiPolicyRow>(
      `
        select id, policy_key, allowed_purposes_jsonb, prohibited_data_jsonb,
               require_human_review, allow_external_model, data_retention_days,
               status
        from ai_policies
        where id = $1
        limit 1
      `,
      [demoAiIds.policyId],
    ),
    pool.query<AiModelProfileRow>(
      `
        select id, provider, model_name, model_version, data_region,
               allowed_for_phi, allowed_for_student_data, max_tokens, status
        from ai_model_profiles
        where id = $1
        limit 1
      `,
      [demoAiIds.modelProfileId],
    ),
    pool.query<AiPromptTemplateRow>(
      `
        select id, key, purpose, version_label, status
        from ai_prompt_templates
        where id = $1
        limit 1
      `,
      [demoAiIds.promptTemplateId],
    ),
  ]);

  const policyRow = policy.rows[0];
  const modelRow = modelProfile.rows[0];
  const promptRow = promptTemplate.rows[0];
  if (!policyRow || !modelRow || !promptRow) return undefined;

  return aiPolicyGovernanceFromRows(policyRow, modelRow, promptRow);
}

async function insertCreated(
  pool: QueryPool,
  result: {
    suggestion: AiSuggestion;
    auditEvent: AiAuditEvent;
    actorUserId: string;
  },
  clientMetadata?: { ipAddress?: string; userAgent?: string },
) {
  const aiJobId = randomUUID();
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into ai_jobs (
          id, tenant_id, portfolio_id, requested_by_user_id, ai_policy_id,
          ai_model_profile_id, prompt_template_id, purpose, input_resource_type,
          input_resource_id, status, started_at, completed_at
        )
        values ($1, (select tenant_id from portfolios where id = $2), $2, $3, $4, $5, $6, $7, $8, $9, 'completed', now(), now())
        on conflict (id) do nothing
      `,
      [
        aiJobId,
        result.suggestion.portfolioId,
        result.actorUserId,
        demoAiIds.policyId,
        demoAiIds.modelProfileId,
        demoAiIds.promptTemplateId,
        result.suggestion.suggestionType,
        result.suggestion.resourceType,
        result.suggestion.resourceId,
      ],
    );
    const usage = usageForPurpose(result.suggestion.suggestionType);
    await pool.query(
      `
        insert into ai_model_runs (
          ai_job_id, model_provider, model_name, prompt_version, input_hash,
          output_hash, token_input_count, token_output_count, estimated_cost,
          latency_ms
        )
        values ($1, 'demo', 'rules-engine', '2026.1', $2, $3, 0, 0, $4, 0)
      `,
      [
        aiJobId,
        hashValue(
          `${result.suggestion.resourceType}:${result.suggestion.resourceId}`,
        ),
        hashValue(JSON.stringify(result.suggestion.suggestion)),
        usage.estimatedCost,
      ],
    );
    await pool.query(
      `
        insert into ai_usage_ledger (
          tenant_id, user_id, ai_job_id, purpose, token_count,
          estimated_cost, billable, metadata_jsonb
        )
        values (
          (select tenant_id from portfolios where id = $1),
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8
        )
      `,
      [
        result.suggestion.portfolioId,
        result.actorUserId,
        aiJobId,
        result.suggestion.suggestionType,
        usage.tokenCount,
        usage.estimatedCost,
        usage.billable,
        { suggestionId: result.suggestion.id },
      ],
    );
    await pool.query(
      `
        insert into ai_suggestions (
          id, ai_job_id, portfolio_id, resource_type, resource_id,
          suggestion_type, suggestion_jsonb, confidence, status
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        on conflict (id) do nothing
      `,
      [
        result.suggestion.id,
        aiJobId,
        result.suggestion.portfolioId,
        result.suggestion.resourceType,
        result.suggestion.resourceId,
        result.suggestion.suggestionType,
        result.suggestion.suggestion,
        result.suggestion.confidence,
        result.suggestion.status,
      ],
    );
    await insertAudit(
      pool,
      result.auditEvent,
      result.actorUserId,
      result.suggestion.portfolioId,
      clientMetadata,
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function selectSuggestion(pool: QueryPool, id: string) {
  const result = await pool.query<AiSuggestionRow>(
    `
      select id, portfolio_id, resource_type, resource_id, suggestion_type,
             suggestion_jsonb, confidence, status, reviewed_by_user_id,
             reviewed_at
      from ai_suggestions
      where id = $1
      limit 1
    `,
    [id],
  );
  const row = result.rows[0];

  return row ? aiSuggestionFromRow(row) : undefined;
}

async function updateReviewed(
  pool: QueryPool,
  result: {
    suggestion: AiSuggestion;
    auditEvent: AiAuditEvent;
    actorUserId: string;
  },
  clientMetadata?: { ipAddress?: string; userAgent?: string },
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        update ai_suggestions
        set status = $2,
            reviewed_by_user_id = $3,
            suggestion_jsonb = $4,
            reviewed_at = $5,
            updated_at = now()
        where id = $1
      `,
      [
        result.suggestion.id,
        result.suggestion.status,
        result.actorUserId,
        result.suggestion.suggestion,
        result.suggestion.reviewedAt ?? new Date().toISOString(),
      ],
    );
    await insertAudit(
      pool,
      result.auditEvent,
      result.actorUserId,
      result.suggestion.portfolioId,
      clientMetadata,
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function updateSuggestionPayload(
  pool: QueryPool,
  suggestion: AiSuggestion,
) {
  await pool.query(
    `
      update ai_suggestions
      set suggestion_jsonb = $2, status = $3, updated_at = now()
      where id = $1
    `,
    [suggestion.id, suggestion.suggestion, suggestion.status],
  );
  return true;
}

async function insertEvidenceSummary(
  pool: QueryPool,
  input: AiEvidenceSummaryInput,
) {
  const result = await pool.query<AiEvidenceSummaryRow>(
    `
      insert into ai_evidence_summaries (
        portfolio_id, review_period_id, generated_by_ai_job_id, summary_type,
        summary_text, cited_activity_ids, cited_form_submission_ids, status,
        metadata_jsonb
      )
      values (
        $1,
        $2,
        (select ai_job_id from ai_suggestions where id = $3),
        $4,
        $5,
        $6,
        $7,
        $8,
        $9
      )
      returning id, portfolio_id, review_period_id, summary_type, summary_text,
                cited_activity_ids, cited_form_submission_ids, status,
                metadata_jsonb
    `,
    [
      input.portfolioId,
      input.reviewPeriodId ?? null,
      input.sourceSuggestionId,
      input.summaryType,
      input.summaryText,
      input.citedActivityIds,
      input.citedFormSubmissionIds ?? [],
      input.status,
      evidenceSummaryMetadata(input),
    ],
  );

  return aiEvidenceSummaryFromRow(result.rows[0]);
}

async function insertRedactionScan(
  pool: QueryPool,
  input: AiRedactionScanInput,
  clientMetadata?: { ipAddress?: string; userAgent?: string },
) {
  const aiJobId = randomUUID();
  const usage = usageForPurpose("redaction");
  const auditEvent: AiAuditEvent = {
    actorUserId: input.actorUserId,
    action: "ai_run",
    resourceType: "activity",
    resourceId: input.activityId,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
    afterJsonb: {
      findingType: input.findingType,
      severity: input.severity,
      status: input.status,
    },
  };

  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into ai_jobs (
          id, tenant_id, portfolio_id, requested_by_user_id, ai_policy_id,
          ai_model_profile_id, prompt_template_id, purpose, input_resource_type,
          input_resource_id, status, started_at, completed_at
        )
        values ($1, (select tenant_id from portfolios where id = $2), $2, $3, $4, $5, $6, 'redaction', 'activity', $7, 'completed', now(), now())
      `,
      [
        aiJobId,
        input.portfolioId,
        input.actorUserId,
        demoAiIds.policyId,
        demoAiIds.modelProfileId,
        demoAiIds.promptTemplateId,
        input.activityId,
      ],
    );
    await pool.query(
      `
        insert into ai_model_runs (
          ai_job_id, model_provider, model_name, prompt_version, input_hash,
          output_hash, token_input_count, token_output_count, estimated_cost,
          latency_ms
        )
        values ($1, 'demo', 'rules-engine', '2026.1', $2, $3, $4, 12, $5, 0)
      `,
      [
        aiJobId,
        hashValue(input.textSpan),
        hashValue(`${input.findingType}:${input.suggestedReplacement}`),
        usage.tokenCount,
        usage.estimatedCost,
      ],
    );
    await pool.query(
      `
        insert into ai_usage_ledger (
          tenant_id, user_id, ai_job_id, purpose, token_count, estimated_cost,
          billable, metadata_jsonb
        )
        values ((select tenant_id from portfolios where id = $1), $2, $3, 'redaction', $4, $5, $6, $7)
      `,
      [
        input.portfolioId,
        input.actorUserId,
        aiJobId,
        usage.tokenCount,
        usage.estimatedCost,
        usage.billable,
        { activityId: input.activityId },
      ],
    );
    const finding = await pool.query<AiRedactionFindingRow>(
      `
        insert into ai_redaction_findings (
          ai_job_id, activity_id, finding_type, severity, text_span_hash,
          suggested_replacement, status, metadata_jsonb
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8)
        returning id, activity_id, finding_type, severity, text_span_hash,
                  suggested_replacement, status, reviewed_by_user_id,
                  reviewed_at
      `,
      [
        aiJobId,
        input.activityId,
        input.findingType,
        input.severity,
        hashValue(input.textSpan),
        input.suggestedReplacement,
        input.status,
        { source: "demo_redaction_scan" },
      ],
    );
    await insertAudit(
      pool,
      auditEvent,
      input.actorUserId,
      input.portfolioId,
      clientMetadata,
    );
    await pool.query("commit");

    return { finding: aiRedactionFindingFromRow(finding.rows[0]), auditEvent };
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function updateRedactionFindingReview(
  pool: QueryPool,
  input: AiRedactionFindingReviewInput,
) {
  const result = await pool.query<AiRedactionFindingRow>(
    `
      update ai_redaction_findings
      set status = $2,
          reviewed_by_user_id = $3,
          reviewed_at = now(),
          updated_at = now()
      where id = $1 and status = 'open'
      returning id, activity_id, finding_type, severity, text_span_hash,
                suggested_replacement, status, reviewed_by_user_id,
                reviewed_at
    `,
    [input.id, input.status, input.reviewedByUserId],
  );

  const row = result.rows[0];
  return row ? aiRedactionFindingFromRow(row) : undefined;
}

async function insertAudit(
  pool: QueryPool,
  event: AiAuditEvent,
  actorUserId: string,
  portfolioId: string,
  clientMetadata?: { ipAddress?: string; userAgent?: string },
) {
  await pool.query(
    `
      insert into audit_events (
        tenant_id, actor_user_id, actor_role_key, action, resource_type, resource_id,
        portfolio_id, organisation_id, request_id, ip_address, user_agent,
        before_jsonb, after_jsonb, source_type, source_system
      )
      values (
        (select tenant_id from portfolios where id = $1),
        $2,
        $3,
        $4,
        $5,
        $6,
        $1,
        (
          select pr.organisation_id
          from portfolios po
          join programmes pr on pr.id = po.programme_id
          where po.id = $1
        ),
        $7,
        $8,
        $9,
        $10,
        $11,
        'ai',
        'ai-assist'
      )
    `,
    [
      portfolioId,
      actorUserId,
      event.actorRoleKey ?? actorRoleKeyForUser(actorUserId),
      event.action,
      event.resourceType,
      event.resourceId,
      event.requestId ?? randomUUID(),
      event.ipAddress ?? clientMetadata?.ipAddress ?? null,
      event.userAgent ?? clientMetadata?.userAgent ?? null,
      event.beforeJsonb ?? null,
      event.afterJsonb ?? null,
    ],
  );
}

async function insertAuditRead(
  pool: QueryPool,
  input: {
    actorUserId: string;
    portfolioId: string;
    reason: string;
    ipAddress?: string;
  },
) {
  const result = await pool.query<AiAuditReadEventRow>(
    `
      insert into audit_events (
        tenant_id, actor_user_id, action, resource_type, resource_id, portfolio_id,
        ip_address, source_type, source_system, after_jsonb
      )
      values (
        (select tenant_id from portfolios where id = $1),
        $2,
        'ai_governance_read',
        'ai_governance',
        $1,
        $1,
        $4,
        'ai',
        'ai-assist',
        jsonb_build_object('reason', $3)
      )
      returning id, actor_user_id, resource_type, resource_id, portfolio_id,
                after_jsonb ->> 'reason' as reason, ip_address, occurred_at
    `,
    [
      input.portfolioId,
      input.actorUserId,
      input.reason,
      input.ipAddress ?? null,
    ],
  );

  return aiAuditReadEventFromRow(result.rows[0]);
}

async function ignoreDbErrors<T>(operation: () => Promise<T>) {
  try {
    return await operation();
  } catch {
    return undefined;
  }
}

function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

type AiSuggestionRow = {
  id: string;
  portfolio_id: string;
  resource_type: AiSuggestion["resourceType"];
  resource_id: string;
  suggestion_type: AiSuggestion["suggestionType"];
  suggestion_jsonb: Record<string, unknown>;
  confidence: number | null;
  status: AiSuggestion["status"];
  reviewed_by_user_id: string | null;
  reviewed_at: Date | string | null;
};

type AiModelRunView = {
  modelProvider: string;
  modelName: string;
  promptVersion: string;
  inputHash: string;
  outputHash: string;
  tokenInputCount: number;
  tokenOutputCount: number;
  estimatedCost: string;
  latencyMs: number;
  createdAt: string;
  suggestionId?: string;
};

type AiJobRow = {
  id: string;
  requested_by_user_id: string;
  purpose: AiPurpose;
  input_resource_type: string;
  input_resource_id: string;
  status: string;
  started_at: Date | string | null;
  completed_at: Date | string | null;
  error_message: string | null;
};

type AiUsageLedgerView = {
  userId: string;
  purpose: AiSuggestion["suggestionType"];
  tokenCount: number;
  estimatedCost: string;
  billable: boolean;
  suggestionId?: string;
};

type AiEvidenceSummaryInput = {
  portfolioId: string;
  reviewPeriodId?: string;
  summaryType: "arcp_panel";
  summaryText: string;
  citedActivityIds: string[];
  citedFormSubmissionIds?: string[];
  status: "draft" | "accepted" | "rejected";
  sourceSuggestionId: string;
  reviewedByUserId?: string;
  reviewedAt?: string;
  reviewRationale?: string;
};

type AiEvidenceSummaryView = AiEvidenceSummaryInput & {
  id: string;
};

type AiRedactionScanInput = {
  portfolioId: string;
  activityId: string;
  actorUserId: string;
  textSpan: string;
  findingType: "rare_identifier";
  severity: "low" | "medium" | "high" | "blocking";
  suggestedReplacement: string;
  status: "open";
  ipAddress?: string;
  userAgent?: string;
};

type AiRedactionFindingStatus =
  | "open"
  | "accepted"
  | "false_positive"
  | "human_approved";

type AiRedactionFindingView = {
  id: string;
  activityId: string;
  findingType: AiRedactionScanInput["findingType"];
  severity: AiRedactionScanInput["severity"];
  textSpanHash: string;
  suggestedReplacement: string;
  status: AiRedactionFindingStatus;
  reviewedByUserId?: string;
  reviewedAt?: string;
};

type AiRedactionFindingReviewInput = {
  id: string;
  status: Exclude<AiRedactionFindingStatus, "open">;
  reviewedByUserId: string;
};

type AiModelRunRow = {
  model_provider: string;
  model_name: string;
  prompt_version: string;
  input_hash: string;
  output_hash: string;
  token_input_count: number;
  token_output_count: number;
  estimated_cost: string | null;
  latency_ms: number | null;
  created_at: Date | string;
  suggestion_id: string | null;
};

type AiAuditEventRow = {
  actor_user_id: string;
  actor_role_key: string | null;
  action: AiAuditEvent["action"];
  resource_type: string;
  resource_id: string;
  portfolio_id: string | null;
  organisation_id: string | null;
  request_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  before_jsonb: Record<string, unknown> | null;
  after_jsonb: Record<string, unknown> | null;
  occurred_at: Date | string;
};

type AiAuditReadEventRow = {
  id: string;
  actor_user_id: string;
  resource_type: string;
  resource_id: string;
  portfolio_id: string | null;
  reason: string | null;
  ip_address: string | null;
  occurred_at: Date | string;
};

type AiUsageLedgerRow = {
  user_id: string;
  purpose: AiSuggestion["suggestionType"];
  token_count: number;
  estimated_cost: string | null;
  billable: boolean;
  suggestion_id: string | null;
};

type AiEvidenceSummaryRow = {
  id: string;
  portfolio_id: string;
  review_period_id: string | null;
  summary_type: AiEvidenceSummaryInput["summaryType"];
  summary_text: string;
  cited_activity_ids: string[];
  cited_form_submission_ids: string[];
  status: AiEvidenceSummaryInput["status"];
  metadata_jsonb: Record<string, unknown>;
};

type AiRedactionFindingRow = {
  id: string;
  activity_id: string;
  finding_type: AiRedactionScanInput["findingType"];
  severity: AiRedactionScanInput["severity"];
  text_span_hash: string;
  suggested_replacement: string | null;
  status: AiRedactionFindingStatus;
  reviewed_by_user_id: string | null;
  reviewed_at: Date | string | null;
};

type AiPolicyRow = {
  id: string;
  policy_key: string;
  allowed_purposes_jsonb: AiPurpose[];
  prohibited_data_jsonb: string[];
  require_human_review: boolean;
  allow_external_model: boolean;
  data_retention_days: number;
  status: string;
};

type AiModelProfileRow = {
  id: string;
  provider: string;
  model_name: string;
  model_version: string | null;
  data_region: string | null;
  allowed_for_phi: boolean;
  allowed_for_student_data: boolean;
  max_tokens: number | null;
  status: string;
};

type AiPromptTemplateRow = {
  id: string;
  key: string;
  purpose: string;
  version_label: string;
  status: string;
};

function aiSuggestionFromRow(row: AiSuggestionRow): AiSuggestion {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    suggestionType: row.suggestion_type,
    suggestion: row.suggestion_jsonb,
    confidence: row.confidence ?? 0,
    status: row.status,
    label: "AI generated",
    reviewedByUserId: row.reviewed_by_user_id ?? undefined,
    reviewedAt: row.reviewed_at
      ? new Date(row.reviewed_at).toISOString()
      : undefined,
  };
}

function withSuggestionReviewMetadata(result: {
  suggestion: AiSuggestion;
  auditEvent: AiAuditEvent;
  actorUserId: string;
}) {
  return {
    ...result,
    suggestion: {
      ...result.suggestion,
      reviewedByUserId: result.actorUserId,
      reviewedAt: result.suggestion.reviewedAt ?? new Date().toISOString(),
    },
  };
}

function aiJobFromRow(row: AiJobRow): AiJobView {
  return {
    id: row.id,
    requestedByUserId: row.requested_by_user_id,
    purpose: row.purpose,
    inputResourceType: row.input_resource_type,
    inputResourceId: row.input_resource_id,
    status: row.status,
    startedAt: row.started_at ? new Date(row.started_at).toISOString() : undefined,
    completedAt: row.completed_at
      ? new Date(row.completed_at).toISOString()
      : undefined,
    errorMessage: row.error_message ?? undefined,
  };
}

function createJobView(result: {
  suggestion: AiSuggestion;
  actorUserId: string;
}): AiJobView {
  const timestamp = new Date().toISOString();
  return {
    id: randomUUID(),
    requestedByUserId: result.actorUserId,
    purpose: result.suggestion.suggestionType,
    inputResourceType: result.suggestion.resourceType,
    inputResourceId: result.suggestion.resourceId,
    status: "completed",
    startedAt: timestamp,
    completedAt: timestamp,
  };
}

function createRedactionJobView(input: AiRedactionScanInput): AiJobView {
  const timestamp = new Date().toISOString();
  return {
    id: randomUUID(),
    requestedByUserId: input.actorUserId,
    purpose: "redaction",
    inputResourceType: "activity",
    inputResourceId: input.activityId,
    status: "completed",
    startedAt: timestamp,
    completedAt: timestamp,
  };
}

function createSuggestionModelRunView(suggestion: AiSuggestion): AiModelRunView {
  const usage = usageForPurpose(suggestion.suggestionType);
  return {
    modelProvider: "demo",
    modelName: "rules-engine",
    promptVersion: "2026.1",
    inputHash: hashValue(`${suggestion.resourceType}:${suggestion.resourceId}`),
    outputHash: hashValue(JSON.stringify(suggestion.suggestion)),
    tokenInputCount: 0,
    tokenOutputCount: 0,
    estimatedCost: usage.estimatedCost,
    latencyMs: 0,
    createdAt: new Date().toISOString(),
    suggestionId: suggestion.id,
  };
}

function createRedactionModelRunView(
  input: AiRedactionScanInput,
): AiModelRunView {
  const usage = usageForPurpose("redaction");
  return {
    modelProvider: "demo",
    modelName: "rules-engine",
    promptVersion: "2026.1",
    inputHash: hashValue(input.textSpan),
    outputHash: hashValue(`${input.findingType}:${input.suggestedReplacement}`),
    tokenInputCount: usage.tokenCount,
    tokenOutputCount: 12,
    estimatedCost: usage.estimatedCost,
    latencyMs: 0,
    createdAt: new Date().toISOString(),
  };
}

function aiPolicyGovernanceFromRows(
  policy: AiPolicyRow,
  modelProfile: AiModelProfileRow,
  promptTemplate: AiPromptTemplateRow,
): AiPolicyGovernanceView {
  return {
    policy: {
      id: policy.id,
      policyKey: policy.policy_key,
      allowedPurposes: policy.allowed_purposes_jsonb,
      prohibitedData: policy.prohibited_data_jsonb,
      requireHumanReview: policy.require_human_review,
      allowExternalModel: policy.allow_external_model,
      dataRetentionDays: policy.data_retention_days,
      status: policy.status,
    },
    modelProfile: {
      id: modelProfile.id,
      provider: modelProfile.provider,
      modelName: modelProfile.model_name,
      modelVersion: modelProfile.model_version ?? undefined,
      dataRegion: modelProfile.data_region ?? undefined,
      allowedForPhi: modelProfile.allowed_for_phi,
      allowedForStudentData: modelProfile.allowed_for_student_data,
      maxTokens: modelProfile.max_tokens ?? undefined,
      status: modelProfile.status,
    },
    promptTemplate: {
      id: promptTemplate.id,
      key: promptTemplate.key,
      purpose: promptTemplate.purpose,
      versionLabel: promptTemplate.version_label,
      status: promptTemplate.status,
    },
  };
}

function createDemoPolicyGovernanceView(): AiPolicyGovernanceView {
  return {
    policy: {
      id: demoAiIds.policyId,
      policyKey: "demo-ai-policy",
      allowedPurposes: [
        "redaction",
        "mapping",
        "evidence_quality",
        "portfolio_gap_summary",
        "supervisor_summary",
        "arcp_summary",
        "pdp_suggestion",
        "certificate_extraction",
        "form_prefill",
        "curriculum_crosswalk",
        "admin_reporting",
        "case_log_deidentification",
      ],
      prohibitedData: [],
      requireHumanReview: true,
      allowExternalModel: false,
      dataRetentionDays: 30,
      status: "active",
    },
    modelProfile: {
      id: demoAiIds.modelProfileId,
      provider: "demo",
      modelName: "rules-engine",
      modelVersion: "2026.1",
      dataRegion: "local",
      allowedForPhi: false,
      allowedForStudentData: true,
      status: "active",
    },
    promptTemplate: {
      id: demoAiIds.promptTemplateId,
      key: "evidence-mapping",
      purpose: "mapping",
      versionLabel: "2026.1",
      status: "active",
    },
  };
}

function aiRedactionFindingFromRow(
  row: AiRedactionFindingRow,
): AiRedactionFindingView {
  return {
    id: row.id,
    activityId: row.activity_id,
    findingType: row.finding_type,
    severity: row.severity,
    textSpanHash: row.text_span_hash,
    suggestedReplacement: row.suggested_replacement ?? "",
    status: row.status,
    reviewedByUserId: row.reviewed_by_user_id ?? undefined,
    reviewedAt: row.reviewed_at ? new Date(row.reviewed_at).toISOString() : undefined,
  };
}

function redactionScanFromInput(input: AiRedactionScanInput) {
  const finding: AiRedactionFindingView = {
    id: randomUUID(),
    activityId: input.activityId,
    findingType: input.findingType,
    severity: input.severity,
    textSpanHash: hashValue(input.textSpan),
    suggestedReplacement: input.suggestedReplacement,
    status: input.status,
  };

  return {
    finding,
    auditEvent: {
      actorUserId: input.actorUserId,
      action: "ai_run",
      resourceType: "activity",
      resourceId: input.activityId,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      afterJsonb: {
        findingType: input.findingType,
        severity: input.severity,
        status: input.status,
      },
    } satisfies AiAuditEvent,
  };
}

function aiEvidenceSummaryFromRow(row: AiEvidenceSummaryRow): AiEvidenceSummaryView {
  const sourceSuggestionId =
    typeof row.metadata_jsonb.sourceSuggestionId === "string"
      ? row.metadata_jsonb.sourceSuggestionId
      : "";
  const reviewedByUserId =
    typeof row.metadata_jsonb.reviewedByUserId === "string"
      ? row.metadata_jsonb.reviewedByUserId
      : undefined;
  const reviewedAt =
    typeof row.metadata_jsonb.reviewedAt === "string"
      ? row.metadata_jsonb.reviewedAt
      : undefined;
  const reviewRationale =
    typeof row.metadata_jsonb.reviewRationale === "string"
      ? row.metadata_jsonb.reviewRationale
      : undefined;

  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    reviewPeriodId: row.review_period_id ?? undefined,
    summaryType: row.summary_type,
    summaryText: row.summary_text,
    citedActivityIds: row.cited_activity_ids,
    citedFormSubmissionIds: row.cited_form_submission_ids,
    status: row.status,
    sourceSuggestionId,
    reviewedByUserId,
    reviewedAt,
    reviewRationale,
  };
}

function evidenceSummaryFromInput(
  input: AiEvidenceSummaryInput,
): AiEvidenceSummaryView {
  return {
    id: randomUUID(),
    ...input,
    citedFormSubmissionIds: input.citedFormSubmissionIds ?? [],
  };
}

function evidenceSummaryMetadata(input: AiEvidenceSummaryInput) {
  return {
    sourceSuggestionId: input.sourceSuggestionId,
    reviewedByUserId: input.reviewedByUserId,
    reviewedAt: input.reviewedAt,
    reviewRationale: input.reviewRationale,
  };
}

function aiUsageLedgerFromRow(row: AiUsageLedgerRow): AiUsageLedgerView {
  return {
    userId: row.user_id,
    purpose: row.purpose,
    tokenCount: row.token_count,
    estimatedCost: row.estimated_cost ?? "0.0000",
    billable: row.billable,
    suggestionId: row.suggestion_id ?? undefined,
  };
}

function createUsageLedgerView(result: {
  suggestion: AiSuggestion;
  actorUserId: string;
}): AiUsageLedgerView {
  const usage = usageForPurpose(result.suggestion.suggestionType);
  return {
    userId: result.actorUserId,
    purpose: result.suggestion.suggestionType,
    tokenCount: usage.tokenCount,
    estimatedCost: usage.estimatedCost,
    billable: usage.billable,
    suggestionId: result.suggestion.id,
  };
}

function usageForPurpose(purpose: AiSuggestion["suggestionType"]) {
  if (purpose === "redaction") {
    return { tokenCount: 80, estimatedCost: "0.0008", billable: true };
  }
  if (purpose === "arcp_summary") {
    return { tokenCount: 420, estimatedCost: "0.0042", billable: true };
  }
  if (purpose === "supervisor_summary") {
    return { tokenCount: 320, estimatedCost: "0.0032", billable: true };
  }
  if (purpose === "evidence_quality") {
    return { tokenCount: 160, estimatedCost: "0.0016", billable: true };
  }
  if (purpose === "portfolio_gap_summary") {
    return { tokenCount: 240, estimatedCost: "0.0024", billable: true };
  }
  if (purpose === "pdp_suggestion") {
    return { tokenCount: 180, estimatedCost: "0.0018", billable: true };
  }
  if (purpose === "certificate_extraction") {
    return { tokenCount: 140, estimatedCost: "0.0014", billable: true };
  }
  if (purpose === "form_prefill") {
    return { tokenCount: 220, estimatedCost: "0.0022", billable: true };
  }
  if (purpose === "curriculum_crosswalk") {
    return { tokenCount: 260, estimatedCost: "0.0026", billable: true };
  }
  if (purpose === "admin_reporting") {
    return { tokenCount: 300, estimatedCost: "0.0030", billable: true };
  }
  if (purpose === "case_log_deidentification") {
    return { tokenCount: 210, estimatedCost: "0.0021", billable: true };
  }
  return { tokenCount: 120, estimatedCost: "0.0012", billable: true };
}

function modelRunFromRow(row: AiModelRunRow): AiModelRunView {
  return {
    modelProvider: row.model_provider,
    modelName: row.model_name,
    promptVersion: row.prompt_version,
    inputHash: row.input_hash,
    outputHash: row.output_hash,
    tokenInputCount: row.token_input_count,
    tokenOutputCount: row.token_output_count,
    estimatedCost: row.estimated_cost ?? "0.0000",
    latencyMs: row.latency_ms ?? 0,
    createdAt: new Date(row.created_at).toISOString(),
    suggestionId: row.suggestion_id ?? undefined,
  };
}

function aiAuditEventFromRow(row: AiAuditEventRow): AiAuditEvent {
  return {
    actorUserId: row.actor_user_id,
    actorRoleKey: row.actor_role_key ?? undefined,
    action: row.action,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    portfolioId: row.portfolio_id ?? undefined,
    organisationId: row.organisation_id ?? undefined,
    requestId: row.request_id ?? undefined,
    ipAddress: row.ip_address ?? undefined,
    userAgent: row.user_agent ?? undefined,
    beforeJsonb: row.before_jsonb ?? undefined,
    afterJsonb: row.after_jsonb ?? undefined,
    occurredAt: new Date(row.occurred_at).toISOString(),
  };
}

function aiAuditReadEventFromRow(row: AiAuditReadEventRow): AiAuditReadEvent {
  return {
    id: row.id,
    actorUserId: row.actor_user_id,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    portfolioId: row.portfolio_id ?? undefined,
    reason: row.reason ?? undefined,
    ipAddress: row.ip_address ?? undefined,
    occurredAt: new Date(row.occurred_at).toISOString(),
  };
}

function auditEventWithContext(
  event: AiAuditEvent,
  portfolioId: string,
  organisationId?: string,
  clientMetadata?: { ipAddress?: string; userAgent?: string },
): AiAuditEvent {
  return {
    ...event,
    actorRoleKey: event.actorRoleKey ?? actorRoleKeyForUser(event.actorUserId),
    portfolioId: event.portfolioId ?? portfolioId,
    organisationId: event.organisationId ?? organisationId,
    requestId: event.requestId ?? randomUUID(),
    ipAddress: event.ipAddress ?? clientMetadata?.ipAddress,
    userAgent: event.userAgent ?? clientMetadata?.userAgent,
    occurredAt: event.occurredAt ?? new Date().toISOString(),
  };
}

function actorRoleKeyForUser(actorUserId: string) {
  if (actorUserId === "reviewer_1") return "arcp_reviewer";
  if (actorUserId === "admin_1") return "programme_admin";
  if (actorUserId === "supervisor_1") return "educational_supervisor";
  if (actorUserId === "hospital_1") return "integration_service_account";
  return "trainee";
}
