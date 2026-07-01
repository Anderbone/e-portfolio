import { createPool } from "@eportfolio/db";
import type { Activity } from "../../evidence/types/index.js";
import type {
  AssessmentCaseLink,
  AssessmentReminder,
  AssessmentRequest,
  AssessmentRequestEvent,
  AssessmentType,
  AssessmentTypeVersion,
  FormCalculationRule,
  FormField,
  FormFieldOption,
  FormSignature,
  FormSection,
  FormTemplate,
  FormTemplateVersion,
  FormCurriculumMapping,
  FormSubmission,
  FormSubmissionRevision,
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
};

export const demoAssessmentIds = {
  formTemplateId: "10000000-0000-0000-0000-000000000007",
  assessmentTypeId: "10000000-0000-0000-0000-000000000009",
  assessmentTypeVersionId: "10000000-0000-0000-0000-00000000000a",
  formTemplateVersionId: "10000000-0000-0000-0000-000000000008",
} as const;

export function createAssessmentRepo(input: {
  requests: AssessmentRequest[];
  requestEvents?: AssessmentRequestEvent[];
  reminders?: AssessmentReminder[];
  caseLinks?: AssessmentCaseLink[];
  submissions: FormSubmission[];
  assessmentTypes?: AssessmentType[];
  assessmentTypeVersions?: AssessmentTypeVersion[];
  formTemplates?: FormTemplate[];
  formTemplateVersions?: FormTemplateVersion[];
  formSections?: FormSection[];
  formFields?: FormField[];
  formFieldOptions?: FormFieldOption[];
  formCalculationRules?: FormCalculationRule[];
  formCurriculumMappings?: FormCurriculumMapping[];
  formSubmissionRevisions?: FormSubmissionRevision[];
  formSignatures?: FormSignature[];
  activities: Activity[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listAssessmentTypes(tenantId: string) {
      if (pool) {
        const types = await ignoreDbErrors(() =>
          selectAssessmentTypes(pool, tenantId),
        );
        if (types && types.length > 0) return types;
      }

      return assessmentTypeFallback(input, tenantId);
    },
    async listAssessmentTypeVersions(assessmentTypeId: string) {
      if (pool) {
        const versions = await ignoreDbErrors(() =>
          selectAssessmentTypeVersions(pool, assessmentTypeId),
        );
        if (versions && versions.length > 0) return versions;
      }

      return assessmentTypeVersionFallback(input, assessmentTypeId);
    },
    async listFormTemplates(tenantId: string) {
      if (pool) {
        const templates = await ignoreDbErrors(() =>
          selectFormTemplates(pool, tenantId),
        );
        if (templates && templates.length > 0) return templates;
      }

      return formTemplateFallback(input, tenantId);
    },
    async listFormTemplateVersions(formTemplateId: string) {
      if (pool) {
        const versions = await ignoreDbErrors(() =>
          selectFormTemplateVersions(pool, formTemplateId),
        );
        if (versions && versions.length > 0) return versions;
      }

      return formTemplateVersionFallback(input, formTemplateId);
    },
    async listFormSections(formTemplateVersionId: string) {
      if (pool) {
        const sections = await ignoreDbErrors(() =>
          selectFormSections(pool, formTemplateVersionId),
        );
        if (sections && sections.length > 0) return sections;
      }

      return formSectionFallback(input, formTemplateVersionId);
    },
    async listFormFields(formTemplateVersionId: string) {
      if (pool) {
        const fields = await ignoreDbErrors(() =>
          selectFormFields(pool, formTemplateVersionId),
        );
        if (fields && fields.length > 0) return fields;
      }

      return formFieldFallback(input, formTemplateVersionId);
    },
    async listFormFieldOptions(formTemplateVersionId: string) {
      if (pool) {
        const options = await ignoreDbErrors(() =>
          selectFormFieldOptions(pool, formTemplateVersionId),
        );
        if (options && options.length > 0) return options;
      }

      return formFieldOptionFallback(input, formTemplateVersionId);
    },
    async listFormCalculationRules(formTemplateVersionId: string) {
      if (pool) {
        const rules = await ignoreDbErrors(() =>
          selectFormCalculationRules(pool, formTemplateVersionId),
        );
        if (rules && rules.length > 0) return rules;
      }

      return formCalculationRuleFallback(input, formTemplateVersionId);
    },
    async listRequests(portfolioId: string) {
      if (pool) {
        const requests = await ignoreDbErrors(() =>
          selectRequests(pool, portfolioId),
        );
        if (requests) return requests;
      }

      return input.requests.filter((item) => item.portfolioId === portfolioId);
    },
    async listRequestEvents(assessmentRequestId: string) {
      if (pool) {
        const events = await ignoreDbErrors(() =>
          selectRequestEvents(pool, assessmentRequestId),
        );
        if (events) return events;
      }

      return (input.requestEvents ?? [])
        .filter((event) => event.assessmentRequestId === assessmentRequestId)
        .sort((left, right) => left.eventAt.getTime() - right.eventAt.getTime());
    },
    async listReminders(assessmentRequestId: string) {
      if (pool) {
        const reminders = await ignoreDbErrors(() =>
          selectReminders(pool, assessmentRequestId),
        );
        if (reminders) return reminders;
      }

      return (input.reminders ?? [])
        .filter((reminder) => reminder.assessmentRequestId === assessmentRequestId)
        .sort(
          (left, right) =>
            left.scheduledAt.getTime() - right.scheduledAt.getTime(),
        );
    },
    async listCaseLinks(assessmentRequestId: string) {
      if (pool) {
        const caseLinks = await ignoreDbErrors(() =>
          selectCaseLinks(pool, assessmentRequestId),
        );
        if (caseLinks) return caseLinks;
      }

      return (input.caseLinks ?? [])
        .filter((link) => link.assessmentRequestId === assessmentRequestId)
        .sort((left, right) =>
          left.caseLogActivityId.localeCompare(right.caseLogActivityId),
        );
    },
    async saveRequest(request: AssessmentRequest) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertRequest(pool, request));
        if (saved) return request;
      }

      input.requests.push(request);
      return request;
    },
    async saveRequestEvent(event: AssessmentRequestEvent) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertRequestEvent(pool, event),
        );
        if (saved) return event;
      }

      input.requestEvents?.push(event);
      return event;
    },
    async saveReminder(reminder: AssessmentReminder) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertReminder(pool, reminder),
        );
        if (saved) return saved;
      }

      upsertReminderMemory(input.reminders, reminder);
      return reminder;
    },
    async saveCaseLink(caseLink: AssessmentCaseLink) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertCaseLink(pool, caseLink),
        );
        if (saved) return saved;
      }

      upsertCaseLinkMemory(input.caseLinks, caseLink);
      return caseLink;
    },
    async findRequest(id: string) {
      if (pool) {
        const request = await ignoreDbErrors(() => selectRequest(pool, id));
        if (request) return request;
      }

      return input.requests.find((item) => item.id === id);
    },
    async getFormSubmissionPortfolioId(formSubmissionId: string) {
      if (pool) {
        const portfolioId = await ignoreDbErrors(() =>
          selectFormSubmissionPortfolioId(pool, formSubmissionId),
        );
        if (portfolioId) return portfolioId;
      }

      return input.submissions.find((item) => item.id === formSubmissionId)
        ?.portfolioId;
    },
    async listFormCurriculumMappings(formSubmissionId: string) {
      if (pool) {
        const mappings = await ignoreDbErrors(() =>
          selectFormCurriculumMappings(pool, formSubmissionId),
        );
        if (mappings) return mappings;
      }

      return (input.formCurriculumMappings ?? [])
        .filter((item) => item.formSubmissionId === formSubmissionId)
        .sort((left, right) =>
          left.curriculumNodeId.localeCompare(right.curriculumNodeId),
        );
    },
    async listFormSubmissionRevisions(formSubmissionId: string) {
      if (pool) {
        const revisions = await ignoreDbErrors(() =>
          selectFormSubmissionRevisions(pool, formSubmissionId),
        );
        if (revisions) return revisions;
      }

      return (input.formSubmissionRevisions ?? [])
        .filter((item) => item.formSubmissionId === formSubmissionId)
        .sort((left, right) => left.revisionNumber - right.revisionNumber);
    },
    async listFormSignatures(formSubmissionId: string) {
      if (pool) {
        const signatures = await ignoreDbErrors(() =>
          selectFormSignatures(pool, formSubmissionId),
        );
        if (signatures) return signatures;
      }

      return (input.formSignatures ?? [])
        .filter((item) => item.formSubmissionId === formSubmissionId)
        .sort((left, right) => left.signedAt.getTime() - right.signedAt.getTime());
    },
    async saveFormCurriculumMapping(mapping: FormCurriculumMapping) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertFormCurriculumMapping(pool, mapping),
        );
        if (saved) return saved;
      }

      upsertFormCurriculumMappingMemory(input.formCurriculumMappings, mapping);
      return mapping;
    },
    async saveFormSubmissionRevision(revision: FormSubmissionRevision) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertFormSubmissionRevision(pool, revision),
        );
        if (saved) return saved;
      }

      upsertFormSubmissionRevisionMemory(
        input.formSubmissionRevisions,
        revision,
      );
      return revision;
    },
    async saveFormSignature(signature: FormSignature) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertFormSignature(pool, signature),
        );
        if (saved) return saved;
      }

      upsertFormSignatureMemory(input.formSignatures, signature);
      return signature;
    },
    async saveSubmitted(result: {
      request: AssessmentRequest;
      submission: FormSubmission;
      activity: Activity;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertSubmission(pool, result),
        );
        if (saved) return result;
      }

      const request = input.requests.find(
        (item) => item.id === result.request.id,
      );
      if (request) Object.assign(request, result.request);
      input.submissions.push(result.submission);
      input.activities.unshift(result.activity);
      return result;
    },
  };
}

async function selectFormSubmissionPortfolioId(
  pool: QueryPool,
  formSubmissionId: string,
) {
  const result = await pool.query<{ portfolio_id: string }>(
    `
      select portfolio_id
      from form_submissions
      where id = $1
      limit 1
    `,
    [formSubmissionId],
  );

  return result.rows[0]?.portfolio_id;
}

async function selectAssessmentTypes(pool: QueryPool, tenantId: string) {
  const result = await pool.query<AssessmentTypeRow>(
    `
      select id, tenant_id, code, name, description, assessment_category,
             form_template_id, requires_case_log, allows_external_assessor,
             allows_trainee_initiated, allows_assessor_initiated,
             max_curriculum_mappings, status
      from assessment_types
      where tenant_id = $1 and deleted_at is null
      order by code
    `,
    [tenantId],
  );

  return result.rows.map(assessmentTypeFromRow);
}

async function selectAssessmentTypeVersions(
  pool: QueryPool,
  assessmentTypeId: string,
) {
  const result = await pool.query<AssessmentTypeVersionRow>(
    `
      select id, assessment_type_id, form_template_version_id,
             effective_from, effective_to, rule_jsonb, status
      from assessment_type_versions
      where assessment_type_id = $1 and deleted_at is null
      order by effective_from desc nulls last, id
    `,
    [assessmentTypeId],
  );

  return result.rows.map(assessmentTypeVersionFromRow);
}

async function selectFormTemplates(pool: QueryPool, tenantId: string) {
  const result = await pool.query<FormTemplateRow>(
    `
      select id, tenant_id, name, form_type, description,
             owner_organisation_id, status
      from form_templates
      where tenant_id = $1 and deleted_at is null
      order by name
    `,
    [tenantId],
  );

  return result.rows.map(formTemplateFromRow);
}

async function selectFormTemplateVersions(
  pool: QueryPool,
  formTemplateId: string,
) {
  const result = await pool.query<FormTemplateVersionRow>(
    `
      select id, form_template_id, version_label, effective_from, effective_to,
             schema_jsonb, print_schema_jsonb, publication_status,
             published_at, published_by_user_id
      from form_template_versions
      where form_template_id = $1 and deleted_at is null
      order by published_at desc nulls last, version_label desc
    `,
    [formTemplateId],
  );

  return result.rows.map(formTemplateVersionFromRow);
}

async function selectFormSections(
  pool: QueryPool,
  formTemplateVersionId: string,
) {
  const result = await pool.query<FormSectionRow>(
    `
      select id, form_template_version_id, parent_section_id, key, title,
             description, sort_order, visibility_rule_jsonb
      from form_sections
      where form_template_version_id = $1 and deleted_at is null
      order by sort_order, title
    `,
    [formTemplateVersionId],
  );

  return result.rows.map(formSectionFromRow);
}

async function selectFormFields(pool: QueryPool, formTemplateVersionId: string) {
  const result = await pool.query<FormFieldRow>(
    `
      select id, form_template_version_id, section_id, key, label, help_text,
             field_type, required, read_only_role_keys, editable_role_keys,
             validation_jsonb, default_value_jsonb, sort_order
      from form_fields
      where form_template_version_id = $1 and deleted_at is null
      order by section_id, sort_order, label
    `,
    [formTemplateVersionId],
  );

  return result.rows.map(formFieldFromRow);
}

async function selectFormFieldOptions(
  pool: QueryPool,
  formTemplateVersionId: string,
) {
  const result = await pool.query<FormFieldOptionRow>(
    `
      select option.id, option.form_field_id, option.value, option.label,
             option.score, option.sort_order, option.active
      from form_field_options option
      join form_fields field on field.id = option.form_field_id
      where field.form_template_version_id = $1
        and field.deleted_at is null
        and option.deleted_at is null
      order by option.form_field_id, option.sort_order, option.label
    `,
    [formTemplateVersionId],
  );

  return result.rows.map(formFieldOptionFromRow);
}

async function selectFormCalculationRules(
  pool: QueryPool,
  formTemplateVersionId: string,
) {
  const result = await pool.query<FormCalculationRuleRow>(
    `
      select id, form_template_version_id, rule_key, rule_type,
             expression_jsonb, error_message, status
      from form_calculation_rules
      where form_template_version_id = $1 and deleted_at is null
      order by rule_key
    `,
    [formTemplateVersionId],
  );

  return result.rows.map(formCalculationRuleFromRow);
}

async function selectFormCurriculumMappings(
  pool: QueryPool,
  formSubmissionId: string,
) {
  const result = await pool.query<FormCurriculumMappingRow>(
    `
      select id, form_submission_id, curriculum_node_id, mapped_by_user_id,
             status, metadata_jsonb
      from form_curriculum_mappings
      where form_submission_id = $1 and deleted_at is null
      order by curriculum_node_id
    `,
    [formSubmissionId],
  );

  return result.rows.map(formCurriculumMappingFromRow);
}

async function upsertFormCurriculumMapping(
  pool: QueryPool,
  mapping: FormCurriculumMapping,
) {
  const result = await pool.query<FormCurriculumMappingRow>(
    `
      insert into form_curriculum_mappings (
        id, form_submission_id, curriculum_node_id, mapped_by_user_id,
        status, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6::jsonb)
      on conflict (form_submission_id, curriculum_node_id) do update set
        mapped_by_user_id = excluded.mapped_by_user_id,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now(),
        deleted_at = null
      returning id, form_submission_id, curriculum_node_id, mapped_by_user_id,
                status, metadata_jsonb
    `,
    [
      mapping.id,
      mapping.formSubmissionId,
      mapping.curriculumNodeId,
      mapping.mappedByUserId ?? null,
      mapping.status,
      mapping.metadata,
    ],
  );

  return formCurriculumMappingFromRow(result.rows[0]);
}

async function selectFormSubmissionRevisions(
  pool: QueryPool,
  formSubmissionId: string,
) {
  const result = await pool.query<FormSubmissionRevisionRow>(
    `
      select id, form_submission_id, revision_number, changed_by_user_id,
             change_type, before_jsonb, after_jsonb, reason, created_at,
             metadata_jsonb
      from form_submission_revisions
      where form_submission_id = $1 and deleted_at is null
      order by revision_number
    `,
    [formSubmissionId],
  );

  return result.rows.map(formSubmissionRevisionFromRow);
}

async function upsertFormSubmissionRevision(
  pool: QueryPool,
  revision: FormSubmissionRevision,
) {
  const result = await pool.query<FormSubmissionRevisionRow>(
    `
      insert into form_submission_revisions (
        id, form_submission_id, revision_number, changed_by_user_id,
        change_type, before_jsonb, after_jsonb, reason, created_at,
        metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8, $9, $10::jsonb)
      on conflict (form_submission_id, revision_number) do update set
        changed_by_user_id = excluded.changed_by_user_id,
        change_type = excluded.change_type,
        before_jsonb = excluded.before_jsonb,
        after_jsonb = excluded.after_jsonb,
        reason = excluded.reason,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now(),
        deleted_at = null
      returning id, form_submission_id, revision_number, changed_by_user_id,
                change_type, before_jsonb, after_jsonb, reason, created_at,
                metadata_jsonb
    `,
    [
      revision.id,
      revision.formSubmissionId,
      revision.revisionNumber,
      revision.changedByUserId,
      revision.changeType,
      revision.before,
      revision.after,
      revision.reason ?? null,
      revision.createdAt,
      revision.metadata,
    ],
  );

  return formSubmissionRevisionFromRow(result.rows[0]);
}

async function selectFormSignatures(pool: QueryPool, formSubmissionId: string) {
  const result = await pool.query<FormSignatureRow>(
    `
      select id, form_submission_id, signer_user_id, signer_role,
             signature_meaning, signed_at, ip_address, signature_hash,
             revoked_at, revoke_reason, metadata_jsonb
      from form_signatures
      where form_submission_id = $1 and deleted_at is null
      order by signed_at, created_at
    `,
    [formSubmissionId],
  );

  return result.rows.map(formSignatureFromRow);
}

async function upsertFormSignature(
  pool: QueryPool,
  signature: FormSignature,
) {
  const result = await pool.query<FormSignatureRow>(
    `
      insert into form_signatures (
        id, form_submission_id, signer_user_id, signer_role,
        signature_meaning, signed_at, ip_address, signature_hash,
        revoked_at, revoke_reason, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)
      on conflict (id) do update set
        signer_user_id = excluded.signer_user_id,
        signer_role = excluded.signer_role,
        signature_meaning = excluded.signature_meaning,
        signed_at = excluded.signed_at,
        ip_address = excluded.ip_address,
        signature_hash = excluded.signature_hash,
        revoked_at = excluded.revoked_at,
        revoke_reason = excluded.revoke_reason,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now(),
        deleted_at = null
      returning id, form_submission_id, signer_user_id, signer_role,
                signature_meaning, signed_at, ip_address, signature_hash,
                revoked_at, revoke_reason, metadata_jsonb
    `,
    [
      signature.id,
      signature.formSubmissionId,
      signature.signerUserId ?? null,
      signature.signerRole,
      signature.signatureMeaning,
      signature.signedAt,
      signature.ipAddress ?? null,
      signature.signatureHash,
      signature.revokedAt ?? null,
      signature.revokeReason ?? null,
      signature.metadata,
    ],
  );

  return formSignatureFromRow(result.rows[0]);
}

async function insertRequest(pool: QueryPool, request: AssessmentRequest) {
  await pool.query(
    `
      insert into assessment_requests (
        id, tenant_id, portfolio_id, trainee_user_id, assessment_type_id,
        placement_id, case_log_activity_id, requested_by_user_id,
        assessor_user_id, assessor_email, assessor_name, assessor_role_label,
        request_message, due_at, expires_at, status, token_hash
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
      on conflict (id) do update set status = excluded.status, updated_at = now()
    `,
    [
      request.id,
      request.tenantId,
      request.portfolioId,
      request.traineeUserId,
      request.assessmentTypeId,
      request.placementId ?? null,
      request.caseLogActivityId ?? null,
      request.requestedByUserId,
      request.assessorUserId ?? null,
      request.assessorEmail ?? null,
      request.assessorName ?? null,
      request.assessorRoleLabel ?? null,
      request.requestMessage ?? null,
      request.dueAt ?? null,
      request.expiresAt,
      request.status,
      request.tokenHash,
    ],
  );
  return true;
}

async function selectRequest(pool: QueryPool, id: string) {
  const result = await pool.query<AssessmentRequestRow>(
    `
      select id, tenant_id, portfolio_id, trainee_user_id, assessment_type_id,
             placement_id, case_log_activity_id, requested_by_user_id,
             assessor_user_id, assessor_email, assessor_name, assessor_role_label,
             request_message, due_at, expires_at,
             status, token_hash, submitted_form_submission_id
      from assessment_requests
      where id = $1
      limit 1
    `,
    [id],
  );
  const row = result.rows[0];

  return row ? requestFromRow(row) : undefined;
}

async function selectRequests(pool: QueryPool, portfolioId: string) {
  const result = await pool.query<AssessmentRequestRow>(
    `
      select id, tenant_id, portfolio_id, trainee_user_id, assessment_type_id,
             placement_id, case_log_activity_id, requested_by_user_id,
             assessor_user_id, assessor_email, assessor_name, assessor_role_label,
             request_message, due_at, expires_at,
             status, token_hash, submitted_form_submission_id
      from assessment_requests
      where portfolio_id = $1
      order by created_at desc
    `,
    [portfolioId],
  );

  return result.rows.map(requestFromRow);
}

async function selectRequestEvents(
  pool: QueryPool,
  assessmentRequestId: string,
) {
  const result = await pool.query<AssessmentRequestEventRow>(
    `
      select id, assessment_request_id, event_type, actor_user_id,
             event_at, metadata_jsonb
      from assessment_request_events
      where assessment_request_id = $1 and deleted_at is null
      order by event_at, created_at
    `,
    [assessmentRequestId],
  );

  return result.rows.map(requestEventFromRow);
}

async function insertRequestEvent(
  pool: QueryPool,
  event: AssessmentRequestEvent,
) {
  await pool.query(
    `
      insert into assessment_request_events (
        id, assessment_request_id, event_type, actor_user_id, event_at,
        metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6::jsonb)
      on conflict (id) do nothing
    `,
    [
      event.id,
      event.assessmentRequestId,
      event.eventType,
      event.actorUserId ?? null,
      event.eventAt,
      event.metadata,
    ],
  );

  return true;
}

async function selectReminders(
  pool: QueryPool,
  assessmentRequestId: string,
) {
  const result = await pool.query<AssessmentReminderRow>(
    `
      select id, assessment_request_id, reminder_type, scheduled_at, sent_at,
             sent_by_user_id, status, metadata_jsonb
      from assessment_reminders
      where assessment_request_id = $1 and deleted_at is null
      order by scheduled_at, created_at
    `,
    [assessmentRequestId],
  );

  return result.rows.map(reminderFromRow);
}

async function upsertReminder(pool: QueryPool, reminder: AssessmentReminder) {
  const result = await pool.query<AssessmentReminderRow>(
    `
      insert into assessment_reminders (
        id, assessment_request_id, reminder_type, scheduled_at, sent_at,
        sent_by_user_id, status, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
      on conflict (id) do update set
        scheduled_at = excluded.scheduled_at,
        sent_at = excluded.sent_at,
        sent_by_user_id = excluded.sent_by_user_id,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now(),
        deleted_at = null
      returning id, assessment_request_id, reminder_type, scheduled_at, sent_at,
                sent_by_user_id, status, metadata_jsonb
    `,
    [
      reminder.id,
      reminder.assessmentRequestId,
      reminder.reminderType,
      reminder.scheduledAt,
      reminder.sentAt ?? null,
      reminder.sentByUserId ?? null,
      reminder.status,
      reminder.metadata,
    ],
  );

  return reminderFromRow(result.rows[0]);
}

async function selectCaseLinks(
  pool: QueryPool,
  assessmentRequestId: string,
) {
  const result = await pool.query<AssessmentCaseLinkRow>(
    `
      select id, assessment_request_id, case_log_activity_id,
             linked_by_user_id, status, metadata_jsonb
      from assessment_case_links
      where assessment_request_id = $1 and deleted_at is null
      order by created_at, id
    `,
    [assessmentRequestId],
  );

  return result.rows.map(caseLinkFromRow);
}

async function upsertCaseLink(
  pool: QueryPool,
  caseLink: AssessmentCaseLink,
) {
  const result = await pool.query<AssessmentCaseLinkRow>(
    `
      insert into assessment_case_links (
        id, assessment_request_id, case_log_activity_id, linked_by_user_id,
        status, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6::jsonb)
      on conflict (assessment_request_id, case_log_activity_id) do update set
        linked_by_user_id = excluded.linked_by_user_id,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now(),
        deleted_at = null
      returning id, assessment_request_id, case_log_activity_id,
                linked_by_user_id, status, metadata_jsonb
    `,
    [
      caseLink.id,
      caseLink.assessmentRequestId,
      caseLink.caseLogActivityId,
      caseLink.linkedByUserId ?? null,
      caseLink.status,
      caseLink.metadata,
    ],
  );

  return caseLinkFromRow(result.rows[0]);
}

async function insertSubmission(
  pool: QueryPool,
  result: {
    request: AssessmentRequest;
    submission: FormSubmission;
    activity: Activity;
  },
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
        result.activity.id,
        result.activity.tenantId,
        result.activity.portfolioId,
        result.activity.creatorUserId,
        result.activity.ownerUserId,
        result.activity.activityType,
        result.activity.title,
        result.activity.summary ?? null,
        result.activity.body,
        result.activity.visibility,
        result.activity.submissionStatus,
        {
          tagIds: result.activity.tagIds,
          fileIds: result.activity.fileIds,
          curriculumNodeIds: result.activity.curriculumNodeIds,
        },
      ],
    );
    await pool.query(
      `
        insert into form_submissions (
          id, tenant_id, form_template_version_id, portfolio_id, subject_user_id,
          completed_by_user_id, activity_id, assessment_request_id, status,
          submitted_at, locked_at, locked_by_user_id, voided_at, void_reason,
          metadata_jsonb
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15::jsonb)
        on conflict (id) do nothing
      `,
      [
        result.submission.id,
        result.submission.tenantId,
        result.submission.formTemplateVersionId,
        result.submission.portfolioId,
        result.submission.subjectUserId,
        result.submission.completedByUserId ?? null,
        result.submission.activityId ?? result.activity.id,
        result.request.id,
        result.submission.status,
        result.submission.submittedAt ?? null,
        result.submission.lockedAt ?? null,
        result.submission.lockedByUserId ??
          result.submission.completedByUserId ??
          result.request.requestedByUserId,
        result.submission.voidedAt ?? null,
        result.submission.voidReason ?? null,
        result.submission.metadata ?? {},
      ],
    );

    for (const answer of result.submission.answers) {
      await pool.query(
        `
          insert into form_answers (
            id, form_submission_id, field_key, value_jsonb, value_text_search,
            answered_by_user_id, answered_at, metadata_jsonb
          )
          values ($1, $2, $3, $4::jsonb, $5, $6, $7, $8::jsonb)
          on conflict (form_submission_id, field_key) do update set
            value_jsonb = excluded.value_jsonb,
            value_text_search = excluded.value_text_search,
            answered_by_user_id = excluded.answered_by_user_id,
            answered_at = excluded.answered_at,
            metadata_jsonb = excluded.metadata_jsonb,
            updated_at = now(),
            deleted_at = null
        `,
        [
          answer.id,
          result.submission.id,
          answer.fieldKey,
          answer.value,
          answer.valueTextSearch ?? null,
          answer.answeredByUserId ??
            result.submission.lockedByUserId ??
            result.submission.completedByUserId ??
            result.request.requestedByUserId,
          answer.answeredAt ?? result.submission.submittedAt ?? null,
          answer.metadata ?? {},
        ],
      );
    }

    await pool.query(
      `
        update assessment_requests
        set status = $2, submitted_form_submission_id = $3, updated_at = now()
        where id = $1
      `,
      [result.request.id, result.request.status, result.submission.id],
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

type AssessmentRequestRow = {
  id: string;
  tenant_id: string;
  portfolio_id: string;
  trainee_user_id: string;
  assessment_type_id: string;
  placement_id: string | null;
  case_log_activity_id: string | null;
  requested_by_user_id: string;
  assessor_user_id: string | null;
  assessor_email: string | null;
  assessor_name: string | null;
  assessor_role_label: string | null;
  request_message: string | null;
  due_at: Date | string | null;
  expires_at: Date | string;
  status: AssessmentRequest["status"];
  token_hash: string;
  submitted_form_submission_id: string | null;
};

type AssessmentRequestEventRow = {
  id: string;
  assessment_request_id: string;
  event_type: string;
  actor_user_id: string | null;
  event_at: Date | string;
  metadata_jsonb: Record<string, unknown> | null;
};

type AssessmentReminderRow = {
  id: string;
  assessment_request_id: string;
  reminder_type: string;
  scheduled_at: Date | string;
  sent_at: Date | string | null;
  sent_by_user_id: string | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type AssessmentCaseLinkRow = {
  id: string;
  assessment_request_id: string;
  case_log_activity_id: string;
  linked_by_user_id: string | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type AssessmentTypeRow = {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  description: string | null;
  assessment_category: string;
  form_template_id: string;
  requires_case_log: boolean;
  allows_external_assessor: boolean;
  allows_trainee_initiated: boolean;
  allows_assessor_initiated: boolean;
  max_curriculum_mappings: number | null;
  status: string;
};

type AssessmentTypeVersionRow = {
  id: string;
  assessment_type_id: string;
  form_template_version_id: string;
  effective_from: string | Date | null;
  effective_to: string | Date | null;
  rule_jsonb: Record<string, unknown> | null;
  status: string;
};

type FormTemplateRow = {
  id: string;
  tenant_id: string;
  name: string;
  form_type: string;
  description: string | null;
  owner_organisation_id: string | null;
  status: string;
};

type FormTemplateVersionRow = {
  id: string;
  form_template_id: string;
  version_label: string;
  effective_from: string | Date | null;
  effective_to: string | Date | null;
  schema_jsonb: Record<string, unknown>;
  print_schema_jsonb: Record<string, unknown>;
  publication_status: string;
  published_at: string | Date | null;
  published_by_user_id: string | null;
};

type FormSectionRow = {
  id: string;
  form_template_version_id: string;
  parent_section_id: string | null;
  key: string;
  title: string;
  description: string | null;
  sort_order: number;
  visibility_rule_jsonb: Record<string, unknown> | null;
};

type FormFieldRow = {
  id: string;
  form_template_version_id: string;
  section_id: string;
  key: string;
  label: string;
  help_text: string | null;
  field_type: string;
  required: boolean;
  read_only_role_keys: unknown;
  editable_role_keys: unknown;
  validation_jsonb: Record<string, unknown> | null;
  default_value_jsonb: Record<string, unknown> | null;
  sort_order: number;
};

type FormFieldOptionRow = {
  id: string;
  form_field_id: string;
  value: string;
  label: string;
  score: number | null;
  sort_order: number;
  active: boolean;
};

type FormCalculationRuleRow = {
  id: string;
  form_template_version_id: string;
  rule_key: string;
  rule_type: string;
  expression_jsonb: Record<string, unknown> | null;
  error_message: string | null;
  status: string;
};

type FormCurriculumMappingRow = {
  id: string;
  form_submission_id: string;
  curriculum_node_id: string;
  mapped_by_user_id: string | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type FormSubmissionRevisionRow = {
  id: string;
  form_submission_id: string;
  revision_number: number;
  changed_by_user_id: string;
  change_type: string;
  before_jsonb: Record<string, unknown> | null;
  after_jsonb: Record<string, unknown> | null;
  reason: string | null;
  created_at: Date | string;
  metadata_jsonb: Record<string, unknown> | null;
};

type FormSignatureRow = {
  id: string;
  form_submission_id: string;
  signer_user_id: string | null;
  signer_role: string;
  signature_meaning: string;
  signed_at: Date | string;
  ip_address: string | null;
  signature_hash: string;
  revoked_at: Date | string | null;
  revoke_reason: string | null;
  metadata_jsonb: Record<string, unknown> | null;
};

function assessmentTypeFallback(
  input: {
    assessmentTypes?: AssessmentType[];
  },
  tenantId: string,
) {
  const configured = input.assessmentTypes?.filter(
    (type) => type.tenantId === tenantId,
  );
  if (configured?.length) return configured;

  return [
    {
      id: demoAssessmentIds.assessmentTypeId,
      tenantId,
      code: "CBD",
      name: "Case Based Discussion",
      description: "Case based discussion WPBA assessment.",
      assessmentCategory: "clinical",
      formTemplateId: demoAssessmentIds.formTemplateId,
      requiresCaseLog: true,
      allowsExternalAssessor: true,
      allowsTraineeInitiated: true,
      allowsAssessorInitiated: false,
      maxCurriculumMappings: 5,
      status: "active",
    } satisfies AssessmentType,
  ];
}

function assessmentTypeVersionFallback(
  input: {
    assessmentTypeVersions?: AssessmentTypeVersion[];
  },
  assessmentTypeId: string,
) {
  const configured = input.assessmentTypeVersions?.filter(
    (version) => version.assessmentTypeId === assessmentTypeId,
  );
  if (configured?.length) return configured;
  if (assessmentTypeId !== demoAssessmentIds.assessmentTypeId) return [];

  return [
    {
      id: demoAssessmentIds.assessmentTypeVersionId,
      assessmentTypeId,
      formTemplateVersionId: demoAssessmentIds.formTemplateVersionId,
      rule: {
        requiresCaseLog: true,
        maxCurriculumMappings: 5,
      },
      status: "active",
    } satisfies AssessmentTypeVersion,
  ];
}

function formTemplateFallback(
  input: {
    formTemplates?: FormTemplate[];
  },
  tenantId: string,
) {
  const configured = input.formTemplates?.filter(
    (template) => template.tenantId === tenantId,
  );
  if (configured?.length) return configured;

  return [
    {
      id: demoAssessmentIds.formTemplateId,
      tenantId,
      name: "Case Based Discussion",
      formType: "wpba",
      description: "Default WPBA form used by the demo assessment flow.",
      status: "active",
    } satisfies FormTemplate,
  ];
}

function formTemplateVersionFallback(
  input: {
    formTemplateVersions?: FormTemplateVersion[];
  },
  formTemplateId: string,
) {
  const configured = input.formTemplateVersions?.filter(
    (version) => version.formTemplateId === formTemplateId,
  );
  if (configured?.length) return configured;
  if (formTemplateId !== demoAssessmentIds.formTemplateId) return [];

  return [
    {
      id: demoAssessmentIds.formTemplateVersionId,
      formTemplateId,
      versionLabel: "2026.1",
      schema: { fields: ["rating"] },
      printSchema: {},
      publicationStatus: "published",
      publishedByUserId: "admin_1",
    } satisfies FormTemplateVersion,
  ];
}

function formSectionFallback(
  input: {
    formSections?: FormSection[];
  },
  formTemplateVersionId: string,
) {
  const configured = input.formSections?.filter(
    (section) => section.formTemplateVersionId === formTemplateVersionId,
  );
  if (configured?.length) return configured;
  if (formTemplateVersionId !== demoAssessmentIds.formTemplateVersionId) {
    return [];
  }

  return [
    {
      id: "10000000-0000-0000-0000-000000000364",
      formTemplateVersionId,
      key: "assessment_details",
      title: "Assessment details",
      description: "Core WPBA scoring fields.",
      sortOrder: 1,
      visibilityRule: {},
    } satisfies FormSection,
  ];
}

function formFieldFallback(
  input: {
    formFields?: FormField[];
  },
  formTemplateVersionId: string,
) {
  const configured = input.formFields?.filter(
    (field) => field.formTemplateVersionId === formTemplateVersionId,
  );
  if (configured?.length) return configured;
  if (formTemplateVersionId !== demoAssessmentIds.formTemplateVersionId) {
    return [];
  }

  return [
    {
      id: "10000000-0000-0000-0000-000000000365",
      formTemplateVersionId,
      sectionId: "10000000-0000-0000-0000-000000000364",
      key: "rating",
      label: "Global rating",
      helpText: "Overall judgement for this case based discussion.",
      fieldType: "rating",
      required: true,
      readOnlyRoleKeys: ["trainee"],
      editableRoleKeys: ["assessor", "external_assessor"],
      validation: { min: 1, max: 5 },
      defaultValue: { value: 3 },
      sortOrder: 1,
    } satisfies FormField,
  ];
}

function formFieldOptionFallback(
  input: {
    formFields?: FormField[];
    formFieldOptions?: FormFieldOption[];
  },
  formTemplateVersionId: string,
) {
  const fieldIds = new Set(
    formFieldFallback(input, formTemplateVersionId).map((field) => field.id),
  );
  const configured = input.formFieldOptions?.filter((option) =>
    fieldIds.has(option.formFieldId),
  );
  if (configured?.length) return configured;
  if (formTemplateVersionId !== demoAssessmentIds.formTemplateVersionId) {
    return [];
  }

  return [1, 2, 3, 4, 5].map(
    (score) =>
      ({
        id: `10000000-0000-0000-0000-000000000${365 + score}`,
        formFieldId: "10000000-0000-0000-0000-000000000365",
        value: String(score),
        label: `${score}`,
        score,
        sortOrder: score,
        active: true,
      }) satisfies FormFieldOption,
  );
}

function formCalculationRuleFallback(
  input: {
    formCalculationRules?: FormCalculationRule[];
  },
  formTemplateVersionId: string,
) {
  const configured = input.formCalculationRules?.filter(
    (rule) => rule.formTemplateVersionId === formTemplateVersionId,
  );
  if (configured?.length) return configured;
  if (formTemplateVersionId !== demoAssessmentIds.formTemplateVersionId) {
    return [];
  }

  return [
    {
      id: "10000000-0000-0000-0000-000000000371",
      formTemplateVersionId,
      ruleKey: "global_rating_score",
      ruleType: "score",
      expression: { fieldKey: "rating", source: "selected_option_score" },
      status: "active",
    } satisfies FormCalculationRule,
  ];
}

function assessmentTypeFromRow(row: AssessmentTypeRow): AssessmentType {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    code: row.code,
    name: row.name,
    description: row.description ?? undefined,
    assessmentCategory: assessmentCategory(row.assessment_category),
    formTemplateId: row.form_template_id,
    requiresCaseLog: row.requires_case_log,
    allowsExternalAssessor: row.allows_external_assessor,
    allowsTraineeInitiated: row.allows_trainee_initiated,
    allowsAssessorInitiated: row.allows_assessor_initiated,
    maxCurriculumMappings: row.max_curriculum_mappings ?? undefined,
    status: formTemplateStatus(row.status),
  };
}

function assessmentTypeVersionFromRow(
  row: AssessmentTypeVersionRow,
): AssessmentTypeVersion {
  return {
    id: row.id,
    assessmentTypeId: row.assessment_type_id,
    formTemplateVersionId: row.form_template_version_id,
    effectiveFrom: timestampFromRow(row.effective_from),
    effectiveTo: timestampFromRow(row.effective_to),
    rule: row.rule_jsonb ?? {},
    status: formTemplateStatus(row.status),
  };
}

function formTemplateFromRow(row: FormTemplateRow): FormTemplate {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    formType: formTemplateType(row.form_type),
    description: row.description ?? undefined,
    ownerOrganisationId: row.owner_organisation_id ?? undefined,
    status: formTemplateStatus(row.status),
  };
}

function formTemplateVersionFromRow(
  row: FormTemplateVersionRow,
): FormTemplateVersion {
  return {
    id: row.id,
    formTemplateId: row.form_template_id,
    versionLabel: row.version_label,
    effectiveFrom: timestampFromRow(row.effective_from),
    effectiveTo: timestampFromRow(row.effective_to),
    schema: row.schema_jsonb ?? {},
    printSchema: row.print_schema_jsonb ?? {},
    publicationStatus: formTemplatePublicationStatus(row.publication_status),
    publishedAt: timestampFromRow(row.published_at),
    publishedByUserId: row.published_by_user_id ?? undefined,
  };
}

function formSectionFromRow(row: FormSectionRow): FormSection {
  return {
    id: row.id,
    formTemplateVersionId: row.form_template_version_id,
    parentSectionId: row.parent_section_id ?? undefined,
    key: row.key,
    title: row.title,
    description: row.description ?? undefined,
    sortOrder: row.sort_order,
    visibilityRule: row.visibility_rule_jsonb ?? {},
  };
}

function formFieldFromRow(row: FormFieldRow): FormField {
  return {
    id: row.id,
    formTemplateVersionId: row.form_template_version_id,
    sectionId: row.section_id,
    key: row.key,
    label: row.label,
    helpText: row.help_text ?? undefined,
    fieldType: formFieldType(row.field_type),
    required: row.required,
    readOnlyRoleKeys: stringArrayFromRow(row.read_only_role_keys),
    editableRoleKeys: stringArrayFromRow(row.editable_role_keys),
    validation: row.validation_jsonb ?? {},
    defaultValue: row.default_value_jsonb ?? undefined,
    sortOrder: row.sort_order,
  };
}

function formFieldOptionFromRow(row: FormFieldOptionRow): FormFieldOption {
  return {
    id: row.id,
    formFieldId: row.form_field_id,
    value: row.value,
    label: row.label,
    score: row.score ?? undefined,
    sortOrder: row.sort_order,
    active: row.active,
  };
}

function formCalculationRuleFromRow(
  row: FormCalculationRuleRow,
): FormCalculationRule {
  return {
    id: row.id,
    formTemplateVersionId: row.form_template_version_id,
    ruleKey: row.rule_key,
    ruleType: formCalculationRuleType(row.rule_type),
    expression: row.expression_jsonb ?? {},
    errorMessage: row.error_message ?? undefined,
    status: formTemplateStatus(row.status),
  };
}

function requestFromRow(row: AssessmentRequestRow): AssessmentRequest {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    portfolioId: row.portfolio_id,
    traineeUserId: row.trainee_user_id,
    assessmentTypeId: row.assessment_type_id,
    placementId: row.placement_id ?? undefined,
    caseLogActivityId: row.case_log_activity_id ?? undefined,
    requestedByUserId: row.requested_by_user_id,
    assessorUserId: row.assessor_user_id ?? undefined,
    assessorEmail: row.assessor_email ?? undefined,
    assessorName: row.assessor_name ?? undefined,
    assessorRoleLabel: row.assessor_role_label ?? undefined,
    requestMessage: row.request_message ?? undefined,
    dueAt: dateFromRow(row.due_at),
    expiresAt: new Date(row.expires_at),
    status: row.status,
    tokenHash: row.token_hash,
    submittedFormSubmissionId: row.submitted_form_submission_id ?? undefined,
  };
}

function requestEventFromRow(
  row: AssessmentRequestEventRow,
): AssessmentRequestEvent {
  return {
    id: row.id,
    assessmentRequestId: row.assessment_request_id,
    eventType: requestEventType(row.event_type),
    actorUserId: row.actor_user_id ?? undefined,
    eventAt: dateFromRow(row.event_at) ?? new Date(row.event_at),
    metadata: row.metadata_jsonb ?? {},
  };
}

function reminderFromRow(row: AssessmentReminderRow): AssessmentReminder {
  return {
    id: row.id,
    assessmentRequestId: row.assessment_request_id,
    reminderType: reminderType(row.reminder_type),
    scheduledAt: dateFromRow(row.scheduled_at) ?? new Date(row.scheduled_at),
    sentAt: dateFromRow(row.sent_at),
    sentByUserId: row.sent_by_user_id ?? undefined,
    status: reminderStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function caseLinkFromRow(row: AssessmentCaseLinkRow): AssessmentCaseLink {
  return {
    id: row.id,
    assessmentRequestId: row.assessment_request_id,
    caseLogActivityId: row.case_log_activity_id,
    linkedByUserId: row.linked_by_user_id ?? undefined,
    status: caseLinkStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function timestampFromRow(value: string | Date | null | undefined) {
  if (!value) return undefined;
  return value instanceof Date ? value.toISOString() : value;
}

function dateFromRow(value: string | Date | null | undefined) {
  if (!value) return undefined;
  return value instanceof Date ? value : new Date(value);
}

function formTemplateType(formType: string): FormTemplate["formType"] {
  return [
    "wpba",
    "msf",
    "review",
    "arcp",
    "patient_feedback",
    "survey",
    "certificate",
    "supervisor_report",
    "msf_response",
    "arcp_outcome",
  ].includes(formType)
    ? (formType as FormTemplate["formType"])
    : "survey";
}

function formTemplateStatus(status: string): FormTemplate["status"] {
  return ["draft", "active", "pending", "archived", "retired"].includes(status)
    ? (status as FormTemplate["status"])
    : "active";
}

function assessmentCategory(category: string): AssessmentType["assessmentCategory"] {
  return [
    "clinical",
    "non_clinical",
    "supervisor_report",
    "observed",
    "discussion",
    "wpba",
  ].includes(category)
    ? (category as AssessmentType["assessmentCategory"])
    : "clinical";
}

function requestEventType(
  eventType: string,
): AssessmentRequestEvent["eventType"] {
  return [
    "created",
    "sent",
    "opened",
    "reminder_sent",
    "reassigned",
    "submitted",
    "cancelled",
    "expired",
  ].includes(eventType)
    ? (eventType as AssessmentRequestEvent["eventType"])
    : "created";
}

function reminderType(reminderType: string): AssessmentReminder["reminderType"] {
  return ["automatic", "manual"].includes(reminderType)
    ? (reminderType as AssessmentReminder["reminderType"])
    : "manual";
}

function reminderStatus(status: string): AssessmentReminder["status"] {
  return ["pending", "sent", "cancelled", "failed"].includes(status)
    ? (status as AssessmentReminder["status"])
    : "pending";
}

function caseLinkStatus(status: string): AssessmentCaseLink["status"] {
  return ["active", "pending", "archived", "retired"].includes(status)
    ? (status as AssessmentCaseLink["status"])
    : "active";
}

function formTemplatePublicationStatus(
  status: string,
): FormTemplateVersion["publicationStatus"] {
  return ["draft", "published", "retired"].includes(status)
    ? (status as FormTemplateVersion["publicationStatus"])
    : "draft";
}

function formFieldType(fieldType: string): FormField["fieldType"] {
  return [
    "text",
    "rich_text",
    "select",
    "multi_select",
    "date",
    "rating",
    "file",
    "signature",
    "curriculum_picker",
  ].includes(fieldType)
    ? (fieldType as FormField["fieldType"])
    : "text";
}

function formCalculationRuleType(
  ruleType: string,
): FormCalculationRule["ruleType"] {
  return ["score", "required_if", "show_if", "warning", "outcome_code"].includes(
    ruleType,
  )
    ? (ruleType as FormCalculationRule["ruleType"])
    : "score";
}

function stringArrayFromRow(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function formCurriculumMappingFromRow(
  row: FormCurriculumMappingRow,
): FormCurriculumMapping {
  return {
    id: row.id,
    formSubmissionId: row.form_submission_id,
    curriculumNodeId: row.curriculum_node_id,
    mappedByUserId: row.mapped_by_user_id ?? undefined,
    status: formCurriculumMappingStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function formSubmissionRevisionFromRow(
  row: FormSubmissionRevisionRow,
): FormSubmissionRevision {
  return {
    id: row.id,
    formSubmissionId: row.form_submission_id,
    revisionNumber: row.revision_number,
    changedByUserId: row.changed_by_user_id,
    changeType: formSubmissionRevisionChangeType(row.change_type),
    before: row.before_jsonb ?? {},
    after: row.after_jsonb ?? {},
    reason: row.reason ?? undefined,
    createdAt: dateFromRow(row.created_at) ?? new Date(row.created_at),
    metadata: row.metadata_jsonb ?? {},
  };
}

function formSubmissionRevisionChangeType(
  changeType: string,
): FormSubmissionRevision["changeType"] {
  return ["draft_edit", "submit", "correction", "admin_unlock", "void"].includes(
    changeType,
  )
    ? (changeType as FormSubmissionRevision["changeType"])
    : "correction";
}

function formSignatureFromRow(row: FormSignatureRow): FormSignature {
  return {
    id: row.id,
    formSubmissionId: row.form_submission_id,
    signerUserId: row.signer_user_id ?? undefined,
    signerRole: row.signer_role,
    signatureMeaning: formSignatureMeaning(row.signature_meaning),
    signedAt: dateFromRow(row.signed_at) ?? new Date(row.signed_at),
    ipAddress: row.ip_address ?? undefined,
    signatureHash: row.signature_hash,
    revokedAt: dateFromRow(row.revoked_at),
    revokeReason: row.revoke_reason ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function formSignatureMeaning(
  meaning: string,
): FormSignature["signatureMeaning"] {
  return [
    "author",
    "supervisor_approval",
    "panel_signoff",
    "trainee_acknowledgement",
  ].includes(meaning)
    ? (meaning as FormSignature["signatureMeaning"])
    : "author";
}

function formCurriculumMappingStatus(
  status: string,
): FormCurriculumMapping["status"] {
  return ["suggested", "accepted", "rejected", "verified", "retired"].includes(
    status,
  )
    ? (status as FormCurriculumMapping["status"])
    : "accepted";
}

function upsertFormCurriculumMappingMemory(
  items: FormCurriculumMapping[] | undefined,
  mapping: FormCurriculumMapping,
) {
  if (!items) return;
  const index = items.findIndex(
    (item) =>
      item.formSubmissionId === mapping.formSubmissionId &&
      item.curriculumNodeId === mapping.curriculumNodeId,
  );
  if (index === -1) items.unshift(mapping);
  else items[index] = { ...mapping, id: items[index].id };
}

function upsertFormSubmissionRevisionMemory(
  items: FormSubmissionRevision[] | undefined,
  revision: FormSubmissionRevision,
) {
  if (!items) return;
  const index = items.findIndex(
    (item) =>
      item.formSubmissionId === revision.formSubmissionId &&
      item.revisionNumber === revision.revisionNumber,
  );
  if (index === -1) items.push(revision);
  else items[index] = { ...revision, id: items[index].id };
}

function upsertFormSignatureMemory(
  items: FormSignature[] | undefined,
  signature: FormSignature,
) {
  if (!items) return;
  const index = items.findIndex((item) => item.id === signature.id);
  if (index === -1) items.push(signature);
  else items[index] = signature;
}

function upsertReminderMemory(
  items: AssessmentReminder[] | undefined,
  reminder: AssessmentReminder,
) {
  if (!items) return;
  const index = items.findIndex((item) => item.id === reminder.id);
  if (index === -1) items.unshift(reminder);
  else items[index] = reminder;
}

function upsertCaseLinkMemory(
  items: AssessmentCaseLink[] | undefined,
  caseLink: AssessmentCaseLink,
) {
  if (!items) return;
  const index = items.findIndex(
    (item) =>
      item.assessmentRequestId === caseLink.assessmentRequestId &&
      item.caseLogActivityId === caseLink.caseLogActivityId,
  );
  if (index === -1) items.unshift(caseLink);
  else items[index] = { ...caseLink, id: items[index].id };
}
