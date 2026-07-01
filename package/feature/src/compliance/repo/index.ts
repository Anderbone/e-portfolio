import { createPool } from "@eportfolio/db";
import type {
  ArchiveJob,
  ComplianceCertificate,
  ComplianceEvidenceActivity,
  ComplianceExamResult,
  CompliancePassport,
  ComplianceTrainingTime,
  DataRetentionPolicy,
  ExamAdminState,
  ExamDiet,
  ExamResultRecord,
  ExamType,
  ExportAuditEvent,
  ExportFileArtifact,
  ExportJob,
  ImportAdminState,
  ImportBatch,
  ImportMappingTemplate,
  ImportRow,
  CertificationRecord,
  MandatoryEvidenceAdminState,
  MandatoryEvidenceConfig,
  MandatoryEvidenceItem,
  TrainingTimeRecord,
  TrainingTimeState,
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
};

export function createComplianceRepo(input: {
  exportJobs: ExportJob[];
  auditEvents: ExportAuditEvent[];
  importBatches?: ImportBatch[];
  importRows?: ImportRow[];
  importTemplates?: ImportMappingTemplate[];
  retentionPolicies?: DataRetentionPolicy[];
  archiveJobs?: ArchiveJob[];
  examTypes?: ExamType[];
  examDiets?: ExamDiet[];
  examResults?: ExamResultRecord[];
  mandatoryEvidenceItems?: MandatoryEvidenceItem[];
  certificationRecords?: CertificationRecord[];
  trainingTimeRecords?: TrainingTimeRecord[];
  activities?: ComplianceEvidenceActivity[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listExports(tenantId: string) {
      if (pool) {
        const exports = await ignoreDbErrors(() =>
          selectExports(pool, tenantId),
        );
        if (exports) return exports;
      }

      return {
        jobs: input.exportJobs.filter((job) => job.tenantId === tenantId),
        auditEvents: input.auditEvents,
      };
    },
    async listImportAdminState(inputArgs: {
      tenantId: string;
      portfolioId: string;
      portfolioStatus: string;
    }): Promise<ImportAdminState> {
      if (pool) {
        const state = await ignoreDbErrors(() =>
          selectImportAdminState(pool, inputArgs),
        );
        if (state) return state;
      }

      const rows = input.importRows ?? [];

      return {
        portfolioStatus: inputArgs.portfolioStatus,
        templates:
          input.importTemplates && input.importTemplates.length > 0
            ? input.importTemplates
            : defaultImportTemplates(inputArgs.tenantId),
        batches: input.importBatches ?? [],
        rows,
        errorRows: importErrorRows(rows),
        retentionPolicies:
          input.retentionPolicies && input.retentionPolicies.length > 0
            ? input.retentionPolicies
            : defaultRetentionPolicies(inputArgs.tenantId),
      };
    },
    async listExamAdminState(inputArgs: {
      tenantId: string;
      portfolioId: string;
    }): Promise<ExamAdminState> {
      if (pool) {
        const state = await ignoreDbErrors(() =>
          selectExamAdminState(pool, inputArgs),
        );
        if (state) return state;
      }

      return {
        examTypes: input.examTypes ?? [],
        examDiets: input.examDiets ?? [],
        examResults: input.examResults ?? [],
      };
    },
    async listMandatoryEvidenceAdminState(inputArgs: {
      tenantId: string;
      portfolioId: string;
    }): Promise<MandatoryEvidenceAdminState> {
      if (pool) {
        const state = await ignoreDbErrors(() =>
          selectMandatoryEvidenceAdminState(pool, inputArgs),
        );
        if (state) return state;
      }

      return {
        mandatoryEvidenceItems: input.mandatoryEvidenceItems ?? [],
        certificationRecords: input.certificationRecords ?? [],
      };
    },
    async listTrainingTimeState(
      portfolioId: string,
    ): Promise<TrainingTimeState> {
      if (pool) {
        const state = await ignoreDbErrors(() =>
          selectTrainingTimeState(pool, portfolioId),
        );
        if (state) return state;
      }

      return {
        records: (input.trainingTimeRecords ?? []).filter(
          (record) => record.portfolioId === portfolioId,
        ),
      };
    },
    async listArchiveJobs(tenantId: string) {
      if (pool) {
        const jobs = await ignoreDbErrors(() =>
          selectArchiveJobs(pool, tenantId),
        );
        if (jobs) return jobs;
      }

      return (input.archiveJobs ?? []).filter((job) => job.tenantId === tenantId);
    },
    async getCompliancePassport(inputArgs: {
      portfolioId: string;
      tenantId: string;
    }) {
      if (pool) {
        const passport = await ignoreDbErrors(() =>
          selectCompliancePassport(pool, inputArgs),
        );
        if (passport) return passport;
      }

      return createCompliancePassport({
        portfolioId: inputArgs.portfolioId,
        activities: input.activities ?? [],
        mandatoryEvidence: withDefaultMandatoryEvidence(
          (input.mandatoryEvidenceItems ?? []).map(
            mandatoryEvidenceConfigFromItem,
          ),
        ),
        certificates: (input.certificationRecords ?? [])
          .filter((record) => record.portfolioId === inputArgs.portfolioId)
          .map(certificationRecordToPassportCertificate),
        examResults: (input.examResults ?? [])
          .filter((result) => result.portfolioId === inputArgs.portfolioId)
          .map(examRecordToPassportResult),
        trainingTime: (input.trainingTimeRecords ?? [])
          .filter((record) => record.portfolioId === inputArgs.portfolioId)
          .map(trainingTimeRecordToPassportRecord),
      });
    },
    async saveExport(result: { job: ExportJob; auditEvent: ExportAuditEvent }) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertExport(pool, result));
        if (saved) return result;
      }

      upsertById(input.exportJobs, result.job);
      input.auditEvents.push(result.auditEvent);
      return result;
    },
    async saveExportJob(job: ExportJob) {
      if (pool) {
        const saved = await ignoreDbErrors(() => upsertExportJob(pool, job));
        if (saved) return job;
      }

      upsertById(input.exportJobs, job);
      return job;
    },
    async saveImport(result: { batch: ImportBatch; rows: ImportRow[] }) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertImport(pool, result));
        if (saved) return result;
      }

      upsertById(input.importBatches, result.batch);
      for (const row of result.rows) upsertById(input.importRows, row);
      return result;
    },
    async saveImportMappingTemplate(template: ImportMappingTemplate) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertImportMappingTemplate(pool, template),
        );
        if (saved) return template;
      }

      upsertById(input.importTemplates, template);
      return template;
    },
    async saveRetentionPolicy(policy: DataRetentionPolicy) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertRetentionPolicy(pool, policy),
        );
        if (saved) return policy;
      }

      upsertById(input.retentionPolicies, policy);
      return policy;
    },
    async saveExamResult(result: {
      examType: ExamType;
      examDiet: ExamDiet;
      examResult: ExamResultRecord;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertExamResult(pool, result),
        );
        if (saved) return result;
      }

      upsertById(input.examTypes, result.examType);
      upsertById(input.examDiets, result.examDiet);
      input.examResults?.push(result.examResult);
      return result;
    },
    async saveMandatoryEvidence(result: {
      mandatoryEvidenceItem: MandatoryEvidenceItem;
      certificationRecord: CertificationRecord;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertMandatoryEvidence(pool, result),
        );
        if (saved) return result;
      }

      upsertById(input.mandatoryEvidenceItems, result.mandatoryEvidenceItem);
      input.certificationRecords?.push(result.certificationRecord);
      return result;
    },
    async saveTrainingTimeRecord(record: TrainingTimeRecord) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertTrainingTimeRecord(pool, record),
        );
        if (saved) return record;
      }

      input.trainingTimeRecords?.push(record);
      return record;
    },
    async saveArchiveJob(job: ArchiveJob) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertArchiveJob(pool, job));
        if (saved) return job;
      }

      upsertById(input.archiveJobs, job);
      return job;
    },
    async setPortfolioReadOnly(portfolioId: string) {
      if (pool) {
        await ignoreDbErrors(() =>
          pool.query(
            "update portfolios set status = 'read_only' where id = $1",
            [portfolioId],
          ),
        );
      }
    },
  };
}

function defaultImportTemplates(tenantId: string): ImportMappingTemplate[] {
  return [
    {
      id: "10000000-0000-0000-0000-000000000395",
      tenantId,
      name: "Legacy activities CSV",
      importType: "activities",
      columnMapping: {
        legacy_id: "sourceReference",
        title: "title",
        result: "resultStatus",
      },
      validationRules: { require: ["legacy_id", "title"] },
      status: "active",
    },
  ];
}

function defaultRetentionPolicies(tenantId: string): DataRetentionPolicy[] {
  return [
    {
      id: "portfolio-retention-policy",
      tenantId,
      resourceType: "portfolio",
      retentionPeriodMonths: 120,
      archiveAfterMonths: 96,
      legalBasis: "training_record",
      status: "active",
    },
  ];
}

const defaultMandatoryEvidence: MandatoryEvidenceConfig[] = [
  {
    key: "case-log",
    label: "Case log evidence",
    acceptedActivityTypes: ["case_log"],
  },
  {
    key: "wpba",
    label: "WPBA evidence",
    acceptedActivityTypes: ["wpba"],
  },
  {
    key: "msf",
    label: "MSF report",
    acceptedActivityTypes: ["msf_report"],
  },
  {
    key: "supervision",
    label: "Supervisor report",
    acceptedActivityTypes: ["supervision"],
  },
  {
    key: "arcp",
    label: "ARCP outcome",
    acceptedActivityTypes: ["arcp_outcome"],
  },
];

function withDefaultMandatoryEvidence(
  configured: readonly MandatoryEvidenceConfig[],
) {
  const merged = new Map<string, MandatoryEvidenceConfig>();
  for (const item of defaultMandatoryEvidence) merged.set(item.key, item);
  for (const item of configured) merged.set(item.key, item);
  return [...merged.values()];
}

function createCompliancePassport(input: {
  portfolioId: string;
  activities: readonly ComplianceEvidenceActivity[];
  mandatoryEvidence?: readonly MandatoryEvidenceConfig[];
  certificates?: readonly ComplianceCertificate[];
  examResults?: readonly ComplianceExamResult[];
  trainingTime?: readonly ComplianceTrainingTime[];
  generatedAt?: string;
}): CompliancePassport {
  const mandatoryEvidence =
    input.mandatoryEvidence && input.mandatoryEvidence.length > 0
      ? input.mandatoryEvidence
      : defaultMandatoryEvidence;
  const mandatoryItems = mandatoryEvidence.map((item) => {
    const activityCount = input.activities.filter(
      (activity) =>
        item.acceptedActivityTypes.includes(activity.activityType) &&
        activity.submissionStatus !== "draft" &&
        activity.submissionStatus !== "archived" &&
        isRedactionReadyActivity(activity),
    ).length;
    const certificateCount = (input.certificates ?? []).filter(
      (certificate) =>
        certificate.mandatoryEvidenceItemId === item.key &&
        certificate.status !== "rejected" &&
        certificate.status !== "expired",
    ).length;
    const evidenceCount = activityCount + certificateCount;

    return {
      ...item,
      evidenceCount,
      status: evidenceCount > 0 ? ("complete" as const) : ("missing" as const),
    };
  });
  const redactionBlockers = input.activities
    .filter(
      (activity) =>
        activity.submissionStatus !== "draft" &&
        activity.submissionStatus !== "archived" &&
        !isRedactionReadyActivity(activity),
    )
    .map(redactionBlockerLabel);

  return {
    portfolioId: input.portfolioId,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    readinessStatus:
      mandatoryItems.every((item) => item.status === "complete") &&
      redactionBlockers.length === 0
        ? "ready"
        : "gaps",
    redactionReady: redactionBlockers.length === 0,
    redactionBlockers,
    mandatoryItems,
    certificates: [...(input.certificates ?? [])],
    examResults: [...(input.examResults ?? [])],
    trainingTime: [...(input.trainingTime ?? [])],
  };
}

async function selectCompliancePassport(
  pool: QueryPool,
  input: { portfolioId: string; tenantId: string },
) {
  const [
    activities,
    mandatoryEvidence,
    certificates,
    examResults,
    trainingTime,
  ] = await Promise.all([
    pool.query<ActivityRow>(
      `
          select id, title, activity_type, submission_status, redaction_status
          from activities
          where portfolio_id = $1
        `,
      [input.portfolioId],
    ),
    pool.query<MandatoryEvidenceRow>(
      `
          select id, name, accepted_activity_types_jsonb
          from mandatory_evidence_items
          where tenant_id = $1 and status <> 'archived'
          order by name
        `,
      [input.tenantId],
    ),
    pool.query<CertificateRow>(
      `
          select mandatory_evidence_item_id, certificate_name,
                 verification_status, expires_on
          from certification_records
          where portfolio_id = $1
          order by expires_on nulls last, certificate_name
        `,
      [input.portfolioId],
    ),
    pool.query<ExamResultRow>(
      `
          select coalesce(et.name, er.exam_type_id::text) as exam_name,
                 er.result_status,
                 coalesce(ed.exam_date::text, er.result_date::text) as diet_date
          from exam_results er
          left join exam_types et on et.id = er.exam_type_id
          left join exam_diets ed on ed.id = er.exam_diet_id
          where er.portfolio_id = $1
          order by er.result_date desc nulls last
        `,
      [input.portfolioId],
    ),
    pool.query<TrainingTimeRow>(
      `
          select record_type, status, starts_on, ends_on, percentage
          from training_time_records
          where portfolio_id = $1
          order by starts_on desc
        `,
      [input.portfolioId],
    ),
  ]);

  return createCompliancePassport({
    portfolioId: input.portfolioId,
    activities: activities.rows.map(activityFromRow),
    mandatoryEvidence: withDefaultMandatoryEvidence(
      mandatoryEvidence.rows.map(mandatoryEvidenceFromRow),
    ),
    certificates: certificates.rows.map(certificateFromRow),
    examResults: examResults.rows.map(examResultFromRow),
    trainingTime: trainingTime.rows.map(trainingTimeFromRow),
  });
}

async function selectImportAdminState(
  pool: QueryPool,
  input: { tenantId: string; portfolioId: string },
): Promise<ImportAdminState> {
  const [portfolio, templates, batches, rows, retentionPolicies] =
    await Promise.all([
      pool.query<PortfolioStatusRow>(
        "select status from portfolios where id = $1",
        [input.portfolioId],
      ),
      pool.query<ImportMappingTemplateRow>(
        `
          select id, tenant_id, name, import_type, column_mapping_jsonb,
                 validation_rules_jsonb, status
          from import_mapping_templates
          where tenant_id = $1
          order by name
        `,
        [input.tenantId],
      ),
      pool.query<ImportBatchRow>(
        `
          select id, tenant_id, import_type, source_system, uploaded_file_id,
                 mapping_template_id, started_by_user_id, status, started_at,
                 completed_at
          from import_batches
          where tenant_id = $1
          order by started_at desc
        `,
        [input.tenantId],
      ),
      pool.query<ImportRowRow>(
        `
          select ir.id, ir.import_batch_id, ir.row_number, ir.source_identifier,
                 ir.raw_jsonb, ir.mapped_jsonb, ir.validation_status,
                 ir.import_status, ir.error_message, ir.target_resource_type,
                 ir.target_resource_id
          from import_rows ir
          join import_batches ib on ib.id = ir.import_batch_id
          where ib.tenant_id = $1
          order by ib.started_at desc, ir.row_number
        `,
        [input.tenantId],
      ),
      pool.query<DataRetentionPolicyRow>(
        `
          select id, tenant_id, resource_type, retention_period_months,
                 archive_after_months, delete_after_months, legal_basis, status
          from data_retention_policies
          where tenant_id = $1
          order by resource_type
        `,
        [input.tenantId],
      ),
    ]);

  const mappedRows = rows.rows.map(importRowFromRow);

  return {
    portfolioStatus: portfolio.rows[0]?.status ?? "unknown",
    templates: templates.rows.map(importTemplateFromRow),
    batches: batches.rows.map(importBatchFromRow),
    rows: mappedRows,
    errorRows: importErrorRows(mappedRows),
    retentionPolicies: retentionPolicies.rows.map(retentionPolicyFromRow),
  };
}

async function selectArchiveJobs(
  pool: QueryPool,
  tenantId: string,
): Promise<ArchiveJob[]> {
  const result = await pool.query<ArchiveJobRow>(
    `
      select id, tenant_id, resource_type, resource_id, policy_id, status,
             started_at, completed_at
      from archive_jobs
      where tenant_id = $1
      order by started_at desc nulls last, created_at desc
    `,
    [tenantId],
  );

  return result.rows.map(archiveJobFromRow);
}

async function selectExamAdminState(
  pool: QueryPool,
  input: { tenantId: string; portfolioId: string },
): Promise<ExamAdminState> {
  const [examTypes, examDiets, examResults] = await Promise.all([
    pool.query<ExamTypeRow>(
      `
        select id, tenant_id, code, name, description, status
        from exam_types
        where tenant_id = $1
        order by name
      `,
      [input.tenantId],
    ),
    pool.query<ExamDietRow>(
      `
        select ed.id, ed.exam_type_id, ed.diet_label, ed.opens_on,
               ed.closes_on, ed.exam_date, ed.results_release_date,
               ed.status
        from exam_diets ed
        join exam_types et on et.id = ed.exam_type_id
        where et.tenant_id = $1
        order by ed.exam_date desc nulls last
      `,
      [input.tenantId],
    ),
    pool.query<ExamResultRecordRow>(
      `
        select er.id, er.portfolio_id, er.exam_type_id, er.exam_diet_id,
               coalesce(et.name, er.exam_type_id::text) as exam_name,
               er.result_status, er.score, er.result_date,
               er.imported_by_user_id, er.source_reference,
               er.visible_to_trainee
        from exam_results er
        left join exam_types et on et.id = er.exam_type_id
        where er.portfolio_id = $1
        order by er.result_date desc nulls last
      `,
      [input.portfolioId],
    ),
  ]);

  return {
    examTypes: examTypes.rows.map(examTypeFromRow),
    examDiets: examDiets.rows.map(examDietFromRow),
    examResults: examResults.rows.map(examResultRecordFromRow),
  };
}

async function selectMandatoryEvidenceAdminState(
  pool: QueryPool,
  input: { tenantId: string; portfolioId: string },
): Promise<MandatoryEvidenceAdminState> {
  const [items, certificates] = await Promise.all([
    pool.query<MandatoryEvidenceItemRow>(
      `
        select id, tenant_id, programme_version_id, requirement_rule_id,
               name, description, renewal_interval_months,
               accepted_activity_types_jsonb, status
        from mandatory_evidence_items
        where tenant_id = $1
        order by name
      `,
      [input.tenantId],
    ),
    pool.query<CertificationRecordRow>(
      `
        select id, portfolio_id, mandatory_evidence_item_id, activity_id,
               certificate_name, provider, issued_on, expires_on,
               verification_status, verified_by_user_id
        from certification_records
        where portfolio_id = $1
        order by expires_on nulls last, certificate_name
      `,
      [input.portfolioId],
    ),
  ]);

  return {
    mandatoryEvidenceItems: items.rows.map(mandatoryEvidenceItemFromRow),
    certificationRecords: certificates.rows.map(certificationRecordFromRow),
  };
}

async function selectTrainingTimeState(
  pool: QueryPool,
  portfolioId: string,
): Promise<TrainingTimeState> {
  const rows = await pool.query<TrainingTimeRecordRow>(
    `
      select id, portfolio_id, record_type, starts_on, ends_on, percentage,
             reason, approved_by_user_id, status
      from training_time_records
      where portfolio_id = $1
      order by starts_on desc
    `,
    [portfolioId],
  );

  return { records: rows.rows.map(trainingTimeRecordFromRow) };
}

async function selectExports(pool: QueryPool, tenantId: string) {
  const [jobs, auditEvents] = await Promise.all([
    pool.query<ExportJobRow>(
      `
        select ej.id, ej.tenant_id, ej.requested_by_user_id, ej.export_type,
               ej.resource_type, ej.resource_id, ej.filters_jsonb, ej.status,
               ej.file_id, ej.requested_at, ej.completed_at,
               f.id as artifact_file_id,
               f.tenant_id as artifact_tenant_id,
               f.storage_provider as artifact_storage_provider,
               f.storage_bucket as artifact_storage_bucket,
               f.storage_key as artifact_storage_key,
               f.original_filename as artifact_original_filename,
               f.mime_type as artifact_mime_type,
               f.size_bytes as artifact_size_bytes,
               f.sha256_hash as artifact_sha256_hash,
               f.virus_scan_status as artifact_virus_scan_status,
               f.created_by_user_id as artifact_created_by_user_id
        from export_jobs ej
        left join files f on f.id = ej.file_id
        where ej.tenant_id = $1
        order by ej.requested_at desc
      `,
      [tenantId],
    ),
    pool.query<ExportAuditEventRow>(
      `
        select actor_user_id, action, resource_type, resource_id
        from audit_events
        where tenant_id = $1 and action = 'export'
        order by occurred_at desc
      `,
      [tenantId],
    ),
  ]);

  return {
    jobs: jobs.rows.map(exportJobFromRow),
    auditEvents: auditEvents.rows.map(exportAuditEventFromRow),
  };
}

async function insertExport(
  pool: QueryPool,
  result: { job: ExportJob; auditEvent: ExportAuditEvent },
) {
  await pool.query("begin");
  try {
    await upsertExportJob(pool, result.job);
    await pool.query(
      `
        insert into audit_events (
          tenant_id, actor_user_id, action, resource_type, resource_id,
          source_type, source_system, after_jsonb
        )
        values ($1, $2, $3, $4, $5, 'api', 'api-v1-export', $6)
      `,
      [
        result.job.tenantId,
        result.auditEvent.actorUserId,
        result.auditEvent.action,
        result.auditEvent.resourceType,
        result.auditEvent.resourceId,
        { exportJobId: result.job.id, filters: result.job.filters ?? {} },
      ],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function upsertExportJob(pool: QueryPool, job: ExportJob) {
  if (job.file) {
    await upsertExportFileArtifact(pool, job.file);
  }

  await pool.query(
    `
      insert into export_jobs (
        id, tenant_id, requested_by_user_id, export_type,
        resource_type, resource_id, filters_jsonb, status, file_id,
        requested_at, completed_at
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      on conflict (id) do update set
        filters_jsonb = excluded.filters_jsonb,
        status = excluded.status,
        file_id = excluded.file_id,
        requested_at = excluded.requested_at,
        completed_at = excluded.completed_at,
        updated_at = now()
    `,
    [
      job.id,
      job.tenantId,
      job.requestedByUserId,
      job.exportType,
      job.resourceType,
      job.resourceId,
      job.filters ?? {},
      job.status,
      job.fileId ?? null,
      job.requestedAt,
      job.completedAt ?? null,
    ],
  );
  return true;
}

async function upsertExportFileArtifact(
  pool: QueryPool,
  file: ExportFileArtifact,
) {
  await pool.query(
    `
      insert into files (
        id, tenant_id, storage_provider, storage_bucket, storage_key,
        original_filename, mime_type, size_bytes, sha256_hash,
        virus_scan_status, created_by_user_id
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      on conflict (id) do update set
        storage_provider = excluded.storage_provider,
        storage_bucket = excluded.storage_bucket,
        storage_key = excluded.storage_key,
        original_filename = excluded.original_filename,
        mime_type = excluded.mime_type,
        size_bytes = excluded.size_bytes,
        sha256_hash = excluded.sha256_hash,
        virus_scan_status = excluded.virus_scan_status,
        updated_at = now()
    `,
    [
      file.id,
      file.tenantId,
      file.storageProvider,
      file.storageBucket ?? null,
      file.storageKey,
      file.originalFilename,
      file.mimeType,
      file.sizeBytes,
      file.sha256Hash,
      file.virusScanStatus,
      file.createdByUserId,
    ],
  );
}

async function insertImport(
  pool: QueryPool,
  result: { batch: ImportBatch; rows: ImportRow[] },
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into import_batches (
          id, tenant_id, import_type, source_system, uploaded_file_id,
          mapping_template_id, started_by_user_id, status, started_at,
          completed_at
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        on conflict (id) do update set
          uploaded_file_id = excluded.uploaded_file_id,
          mapping_template_id = excluded.mapping_template_id,
          status = excluded.status,
          completed_at = excluded.completed_at,
          updated_at = now()
      `,
      [
        result.batch.id,
        result.batch.tenantId,
        result.batch.importType,
        result.batch.sourceSystem,
        result.batch.uploadedFileId ?? null,
        result.batch.mappingTemplateId ?? null,
        result.batch.startedByUserId,
        result.batch.status,
        result.batch.startedAt,
        result.batch.completedAt ?? null,
      ],
    );

    for (const row of result.rows) {
      await pool.query(
        `
          insert into import_rows (
            id, import_batch_id, row_number, source_identifier, raw_jsonb,
            mapped_jsonb, validation_status, import_status, error_message,
            target_resource_type, target_resource_id
          )
          values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          on conflict (id) do update set
            raw_jsonb = excluded.raw_jsonb,
            mapped_jsonb = excluded.mapped_jsonb,
            validation_status = excluded.validation_status,
            import_status = excluded.import_status,
            error_message = excluded.error_message,
            target_resource_type = excluded.target_resource_type,
            target_resource_id = excluded.target_resource_id,
            updated_at = now()
        `,
        [
          row.id,
          row.importBatchId,
          row.rowNumber,
          row.sourceIdentifier,
          row.raw,
          row.mapped,
          row.validationStatus,
          row.importStatus,
          row.errorMessage ?? null,
          row.targetResourceType ?? null,
          row.targetResourceId ?? null,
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

async function upsertImportMappingTemplate(
  pool: QueryPool,
  template: ImportMappingTemplate,
) {
  await pool.query(
    `
      insert into import_mapping_templates (
        id, tenant_id, name, import_type, column_mapping_jsonb,
        validation_rules_jsonb, status
      )
      values ($1, $2, $3, $4, $5, $6, $7)
      on conflict (id) do update set
        name = excluded.name,
        import_type = excluded.import_type,
        column_mapping_jsonb = excluded.column_mapping_jsonb,
        validation_rules_jsonb = excluded.validation_rules_jsonb,
        status = excluded.status,
        updated_at = now()
    `,
    [
      template.id,
      template.tenantId,
      template.name,
      template.importType,
      template.columnMapping,
      template.validationRules,
      template.status,
    ],
  );
  return true;
}

async function upsertRetentionPolicy(
  pool: QueryPool,
  policy: DataRetentionPolicy,
) {
  await pool.query(
    `
      insert into data_retention_policies (
        id, tenant_id, resource_type, retention_period_months,
        archive_after_months, delete_after_months, legal_basis, status
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8)
      on conflict (id) do update set
        resource_type = excluded.resource_type,
        retention_period_months = excluded.retention_period_months,
        archive_after_months = excluded.archive_after_months,
        delete_after_months = excluded.delete_after_months,
        legal_basis = excluded.legal_basis,
        status = excluded.status,
        updated_at = now()
    `,
    [
      policy.id,
      policy.tenantId,
      policy.resourceType,
      policy.retentionPeriodMonths,
      policy.archiveAfterMonths ?? null,
      policy.deleteAfterMonths ?? null,
      policy.legalBasis,
      policy.status,
    ],
  );
  return true;
}

async function insertExamResult(
  pool: QueryPool,
  result: {
    examType: ExamType;
    examDiet: ExamDiet;
    examResult: ExamResultRecord;
  },
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into exam_types (id, tenant_id, code, name, description, status)
        values ($1, $2, $3, $4, $5, $6)
        on conflict (tenant_id, code) do update
          set name = excluded.name,
              description = excluded.description,
              status = excluded.status
      `,
      [
        result.examType.id,
        result.examType.tenantId,
        result.examType.code,
        result.examType.name,
        result.examType.description ?? null,
        result.examType.status,
      ],
    );
    await pool.query(
      `
        insert into exam_diets (
          id, exam_type_id, diet_label, opens_on, closes_on, exam_date,
          results_release_date, status
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8)
        on conflict (id) do update set
          diet_label = excluded.diet_label,
          opens_on = excluded.opens_on,
          closes_on = excluded.closes_on,
          exam_date = excluded.exam_date,
          results_release_date = excluded.results_release_date,
          status = excluded.status
      `,
      [
        result.examDiet.id,
        result.examDiet.examTypeId,
        result.examDiet.dietLabel,
        result.examDiet.opensOn ?? null,
        result.examDiet.closesOn ?? null,
        result.examDiet.examDate ?? null,
        result.examDiet.resultsReleaseDate ?? null,
        result.examDiet.status,
      ],
    );
    await pool.query(
      `
        insert into exam_results (
          id, portfolio_id, exam_type_id, exam_diet_id, result_status,
          score, result_date, imported_by_user_id, source_reference,
          visible_to_trainee
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        on conflict (id) do nothing
      `,
      [
        result.examResult.id,
        result.examResult.portfolioId,
        result.examResult.examTypeId,
        result.examResult.examDietId ?? null,
        result.examResult.resultStatus,
        result.examResult.score ?? null,
        result.examResult.resultDate ?? null,
        result.examResult.importedByUserId,
        result.examResult.sourceReference,
        result.examResult.visibleToTrainee,
      ],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function insertMandatoryEvidence(
  pool: QueryPool,
  result: {
    mandatoryEvidenceItem: MandatoryEvidenceItem;
    certificationRecord: CertificationRecord;
  },
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into mandatory_evidence_items (
          id, tenant_id, programme_version_id, requirement_rule_id, name,
          description, renewal_interval_months, accepted_activity_types_jsonb,
          status
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        on conflict (id) do update
          set programme_version_id = excluded.programme_version_id,
              requirement_rule_id = excluded.requirement_rule_id,
              name = excluded.name,
              description = excluded.description,
              renewal_interval_months = excluded.renewal_interval_months,
              accepted_activity_types_jsonb = excluded.accepted_activity_types_jsonb,
              status = excluded.status
      `,
      [
        result.mandatoryEvidenceItem.id,
        result.mandatoryEvidenceItem.tenantId,
        result.mandatoryEvidenceItem.programmeVersionId ?? null,
        result.mandatoryEvidenceItem.requirementRuleId ?? null,
        result.mandatoryEvidenceItem.name,
        result.mandatoryEvidenceItem.description ?? null,
        result.mandatoryEvidenceItem.renewalIntervalMonths ?? null,
        result.mandatoryEvidenceItem.acceptedActivityTypes,
        result.mandatoryEvidenceItem.status,
      ],
    );
    await pool.query(
      `
        insert into certification_records (
          id, portfolio_id, mandatory_evidence_item_id, activity_id,
          certificate_name, provider, issued_on, expires_on,
          verification_status, verified_by_user_id
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        on conflict (id) do nothing
      `,
      [
        result.certificationRecord.id,
        result.certificationRecord.portfolioId,
        result.certificationRecord.mandatoryEvidenceItemId ?? null,
        result.certificationRecord.activityId ?? null,
        result.certificationRecord.certificateName,
        result.certificationRecord.provider ?? null,
        result.certificationRecord.issuedOn ?? null,
        result.certificationRecord.expiresOn ?? null,
        result.certificationRecord.verificationStatus,
        result.certificationRecord.verifiedByUserId ?? null,
      ],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function insertTrainingTimeRecord(
  pool: QueryPool,
  record: TrainingTimeRecord,
) {
  await pool.query(
    `
      insert into training_time_records (
        id, portfolio_id, record_type, starts_on, ends_on, percentage,
        reason, approved_by_user_id, status
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      on conflict (id) do nothing
    `,
    [
      record.id,
      record.portfolioId,
      record.recordType,
      record.startsOn,
      record.endsOn ?? null,
      record.percentage,
      record.reason ?? null,
      record.approvedByUserId ?? null,
      record.status,
    ],
  );
  return true;
}

async function insertArchiveJob(pool: QueryPool, job: ArchiveJob) {
  await pool.query(
    `
      insert into archive_jobs (
        id, tenant_id, resource_type, resource_id, policy_id, status,
        started_at, completed_at
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8)
      on conflict (id) do update set
        status = excluded.status,
        started_at = excluded.started_at,
        completed_at = excluded.completed_at,
        updated_at = now()
    `,
    [
      job.id,
      job.tenantId,
      job.resourceType,
      job.resourceId,
      job.policyId ?? null,
      job.status,
      job.startedAt ?? null,
      job.completedAt ?? null,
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

type ExportJobRow = {
  id: string;
  tenant_id: string;
  requested_by_user_id: string;
  export_type: ExportJob["exportType"];
  resource_type: ExportJob["resourceType"];
  resource_id: string;
  filters_jsonb: Record<string, unknown>;
  status: ExportJob["status"];
  file_id: string | null;
  requested_at: string | Date;
  completed_at: string | Date | null;
  artifact_file_id: string | null;
  artifact_tenant_id: string | null;
  artifact_storage_provider: string | null;
  artifact_storage_bucket: string | null;
  artifact_storage_key: string | null;
  artifact_original_filename: string | null;
  artifact_mime_type: string | null;
  artifact_size_bytes: number | null;
  artifact_sha256_hash: string | null;
  artifact_virus_scan_status: ExportFileArtifact["virusScanStatus"] | null;
  artifact_created_by_user_id: string | null;
};

type ExportAuditEventRow = {
  actor_user_id: string;
  action: ExportAuditEvent["action"];
  resource_type: string;
  resource_id: string;
};

type ActivityRow = {
  id: string;
  title: string;
  activity_type: string;
  submission_status: ComplianceEvidenceActivity["submissionStatus"];
  redaction_status: ComplianceEvidenceActivity["redactionStatus"];
};

type MandatoryEvidenceRow = {
  id: string;
  name: string;
  accepted_activity_types_jsonb: string[];
};

type CertificateRow = {
  mandatory_evidence_item_id: string | null;
  certificate_name: string;
  verification_status: string;
  expires_on: string | Date | null;
};

type ExamResultRow = {
  exam_name: string;
  result_status: string;
  diet_date: string | Date | null;
};

type TrainingTimeRow = {
  record_type: string;
  status: string;
  starts_on: string | Date | null;
  ends_on: string | Date | null;
  percentage: number;
};

type TrainingTimeRecordRow = TrainingTimeRow & {
  id: string;
  portfolio_id: string;
  reason: string | null;
  approved_by_user_id: string | null;
};

type PortfolioStatusRow = {
  status: string;
};

type ImportMappingTemplateRow = {
  id: string;
  tenant_id: string;
  name: string;
  import_type: string;
  column_mapping_jsonb: Record<string, string>;
  validation_rules_jsonb: Record<string, unknown>;
  status: ImportMappingTemplate["status"];
};

type ImportBatchRow = {
  id: string;
  tenant_id: string;
  import_type: string;
  source_system: string;
  uploaded_file_id: string | null;
  mapping_template_id: string | null;
  started_by_user_id: string;
  status: ImportBatch["status"];
  started_at: string | Date;
  completed_at: string | Date | null;
};

type ImportRowRow = {
  id: string;
  import_batch_id: string;
  row_number: number;
  source_identifier: string;
  raw_jsonb: Record<string, unknown>;
  mapped_jsonb: Record<string, unknown>;
  validation_status: ImportRow["validationStatus"];
  import_status: ImportRow["importStatus"];
  error_message: string | null;
  target_resource_type: string | null;
  target_resource_id: string | null;
};

type DataRetentionPolicyRow = {
  id: string;
  tenant_id: string;
  resource_type: string;
  retention_period_months: number;
  archive_after_months: number | null;
  delete_after_months: number | null;
  legal_basis: string;
  status: DataRetentionPolicy["status"];
};

type ArchiveJobRow = {
  id: string;
  tenant_id: string;
  resource_type: string;
  resource_id: string;
  policy_id: string | null;
  status: ArchiveJob["status"];
  started_at: string | Date | null;
  completed_at: string | Date | null;
};

type ExamTypeRow = {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  description: string | null;
  status: ExamType["status"];
};

type ExamDietRow = {
  id: string;
  exam_type_id: string;
  diet_label: string;
  opens_on: string | Date | null;
  closes_on: string | Date | null;
  exam_date: string | Date | null;
  results_release_date: string | Date | null;
  status: ExamDiet["status"];
};

type ExamResultRecordRow = {
  id: string;
  portfolio_id: string;
  exam_type_id: string;
  exam_diet_id: string | null;
  exam_name: string;
  result_status: ExamResultRecord["resultStatus"];
  score: string | null;
  result_date: string | Date | null;
  imported_by_user_id: string;
  source_reference: string;
  visible_to_trainee: boolean;
};

type MandatoryEvidenceItemRow = {
  id: string;
  tenant_id: string;
  programme_version_id: string | null;
  requirement_rule_id: string | null;
  name: string;
  description: string | null;
  renewal_interval_months: number | null;
  accepted_activity_types_jsonb: string[];
  status: MandatoryEvidenceItem["status"];
};

type CertificationRecordRow = {
  id: string;
  portfolio_id: string;
  mandatory_evidence_item_id: string | null;
  activity_id: string | null;
  certificate_name: string;
  provider: string | null;
  issued_on: string | Date | null;
  expires_on: string | Date | null;
  verification_status: CertificationRecord["verificationStatus"];
  verified_by_user_id: string | null;
};

function activityFromRow(row: ActivityRow): ComplianceEvidenceActivity {
  return {
    id: row.id,
    title: row.title,
    activityType: row.activity_type,
    submissionStatus: row.submission_status,
    redactionStatus: row.redaction_status,
  };
}

function isRedactionReadyActivity(activity: ComplianceEvidenceActivity) {
  return !["warning", "blocked"].includes(
    activity.redactionStatus ?? "not_checked",
  );
}

function redactionBlockerLabel(activity: ComplianceEvidenceActivity) {
  return `${activity.title ?? activity.id ?? activity.activityType} has ${activity.redactionStatus} redaction status`;
}

function mandatoryEvidenceFromRow(
  row: MandatoryEvidenceRow,
): MandatoryEvidenceConfig {
  return {
    key: row.id,
    label: row.name,
    acceptedActivityTypes: row.accepted_activity_types_jsonb,
  };
}

function mandatoryEvidenceConfigFromItem(
  item: MandatoryEvidenceItem,
): MandatoryEvidenceConfig {
  return {
    key: item.id,
    label: item.name,
    acceptedActivityTypes: item.acceptedActivityTypes,
  };
}

function certificateFromRow(row: CertificateRow): ComplianceCertificate {
  const expiresAt = isoDate(row.expires_on);
  const expired =
    expiresAt !== undefined && new Date(`${expiresAt}T00:00:00Z`) < new Date();

  return {
    name: row.certificate_name,
    status: expired ? "expired" : row.verification_status,
    ...(expiresAt ? { expiresAt } : {}),
    ...(row.mandatory_evidence_item_id
      ? { mandatoryEvidenceItemId: row.mandatory_evidence_item_id }
      : {}),
  };
}

function examResultFromRow(row: ExamResultRow): ComplianceExamResult {
  const dietDate = isoDate(row.diet_date);
  return {
    examName: row.exam_name,
    resultStatus: row.result_status,
    ...(dietDate ? { dietDate } : {}),
  };
}

function trainingTimeFromRow(row: TrainingTimeRow): ComplianceTrainingTime {
  const startsOn = isoDate(row.starts_on);
  const endsOn = isoDate(row.ends_on);
  return {
    recordType: row.record_type,
    status: row.status,
    ...(startsOn ? { startsOn } : {}),
    ...(endsOn ? { endsOn } : {}),
    percentage: row.percentage,
  };
}

function trainingTimeRecordFromRow(
  row: TrainingTimeRecordRow,
): TrainingTimeRecord {
  const startsOn = isoDate(row.starts_on);
  const endsOn = isoDate(row.ends_on);
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    recordType: row.record_type as TrainingTimeRecord["recordType"],
    startsOn: startsOn ?? new Date(0).toISOString().slice(0, 10),
    ...(endsOn ? { endsOn } : {}),
    percentage: row.percentage,
    ...(row.reason ? { reason: row.reason } : {}),
    ...(row.approved_by_user_id
      ? { approvedByUserId: row.approved_by_user_id }
      : {}),
    status: row.status as TrainingTimeRecord["status"],
  };
}

function trainingTimeRecordToPassportRecord(
  record: TrainingTimeRecord,
): ComplianceTrainingTime {
  return {
    recordType: record.recordType,
    status: record.status,
    startsOn: record.startsOn,
    ...(record.endsOn ? { endsOn: record.endsOn } : {}),
    percentage: record.percentage,
  };
}

function importTemplateFromRow(
  row: ImportMappingTemplateRow,
): ImportMappingTemplate {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    importType: row.import_type,
    columnMapping: row.column_mapping_jsonb,
    validationRules: row.validation_rules_jsonb,
    status: row.status,
  };
}

function importBatchFromRow(row: ImportBatchRow): ImportBatch {
  const completedAt = isoDateTime(row.completed_at);
  return {
    id: row.id,
    tenantId: row.tenant_id,
    importType: row.import_type,
    sourceSystem: row.source_system,
    ...(row.uploaded_file_id ? { uploadedFileId: row.uploaded_file_id } : {}),
    ...(row.mapping_template_id
      ? { mappingTemplateId: row.mapping_template_id }
      : {}),
    startedByUserId: row.started_by_user_id,
    status: row.status,
    startedAt: isoDateTime(row.started_at) ?? new Date(0).toISOString(),
    ...(completedAt ? { completedAt } : {}),
  };
}

function importRowFromRow(row: ImportRowRow): ImportRow {
  return {
    id: row.id,
    importBatchId: row.import_batch_id,
    rowNumber: row.row_number,
    sourceIdentifier: row.source_identifier,
    raw: row.raw_jsonb,
    mapped: row.mapped_jsonb,
    validationStatus: row.validation_status,
    importStatus: row.import_status,
    ...(row.error_message ? { errorMessage: row.error_message } : {}),
    ...(row.target_resource_type
      ? { targetResourceType: row.target_resource_type }
      : {}),
    ...(row.target_resource_id
      ? { targetResourceId: row.target_resource_id }
      : {}),
  };
}

function importErrorRows(rows: ImportRow[]) {
  return rows.filter(
    (row) =>
      row.validationStatus === "invalid" ||
      row.importStatus === "failed" ||
      Boolean(row.errorMessage),
  );
}

function retentionPolicyFromRow(
  row: DataRetentionPolicyRow,
): DataRetentionPolicy {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    resourceType: row.resource_type,
    retentionPeriodMonths: row.retention_period_months,
    ...(row.archive_after_months !== null
      ? { archiveAfterMonths: row.archive_after_months }
      : {}),
    ...(row.delete_after_months !== null
      ? { deleteAfterMonths: row.delete_after_months }
      : {}),
    legalBasis: row.legal_basis,
    status: row.status,
  };
}

function archiveJobFromRow(row: ArchiveJobRow): ArchiveJob {
  const startedAt = isoDateTime(row.started_at);
  const completedAt = isoDateTime(row.completed_at);
  return {
    id: row.id,
    tenantId: row.tenant_id,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    ...(row.policy_id ? { policyId: row.policy_id } : {}),
    status: row.status,
    ...(startedAt ? { startedAt } : {}),
    ...(completedAt ? { completedAt } : {}),
  };
}

function mandatoryEvidenceItemFromRow(
  row: MandatoryEvidenceItemRow,
): MandatoryEvidenceItem {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    ...(row.programme_version_id
      ? { programmeVersionId: row.programme_version_id }
      : {}),
    ...(row.requirement_rule_id
      ? { requirementRuleId: row.requirement_rule_id }
      : {}),
    name: row.name,
    ...(row.description ? { description: row.description } : {}),
    ...(row.renewal_interval_months !== null
      ? { renewalIntervalMonths: row.renewal_interval_months }
      : {}),
    acceptedActivityTypes: row.accepted_activity_types_jsonb,
    status: row.status,
  };
}

function certificationRecordFromRow(
  row: CertificationRecordRow,
): CertificationRecord {
  const issuedOn = isoDate(row.issued_on);
  const expiresOn = isoDate(row.expires_on);
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    ...(row.mandatory_evidence_item_id
      ? { mandatoryEvidenceItemId: row.mandatory_evidence_item_id }
      : {}),
    ...(row.activity_id ? { activityId: row.activity_id } : {}),
    certificateName: row.certificate_name,
    ...(row.provider ? { provider: row.provider } : {}),
    ...(issuedOn ? { issuedOn } : {}),
    ...(expiresOn ? { expiresOn } : {}),
    verificationStatus: row.verification_status,
    ...(row.verified_by_user_id
      ? { verifiedByUserId: row.verified_by_user_id }
      : {}),
  };
}

function certificationRecordToPassportCertificate(
  record: CertificationRecord,
): ComplianceCertificate {
  const expired =
    record.expiresOn !== undefined &&
    new Date(`${record.expiresOn}T00:00:00Z`) < new Date();
  return {
    name: record.certificateName,
    status: expired ? "expired" : record.verificationStatus,
    ...(record.expiresOn ? { expiresAt: record.expiresOn } : {}),
    ...(record.mandatoryEvidenceItemId
      ? { mandatoryEvidenceItemId: record.mandatoryEvidenceItemId }
      : {}),
  };
}

function examTypeFromRow(row: ExamTypeRow): ExamType {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    code: row.code,
    name: row.name,
    ...(row.description ? { description: row.description } : {}),
    status: row.status,
  };
}

function examDietFromRow(row: ExamDietRow): ExamDiet {
  const opensOn = isoDate(row.opens_on);
  const closesOn = isoDate(row.closes_on);
  const examDate = isoDate(row.exam_date);
  const resultsReleaseDate = isoDate(row.results_release_date);
  return {
    id: row.id,
    examTypeId: row.exam_type_id,
    dietLabel: row.diet_label,
    ...(opensOn ? { opensOn } : {}),
    ...(closesOn ? { closesOn } : {}),
    ...(examDate ? { examDate } : {}),
    ...(resultsReleaseDate ? { resultsReleaseDate } : {}),
    status: row.status,
  };
}

function examResultRecordFromRow(row: ExamResultRecordRow): ExamResultRecord {
  const resultDate = isoDate(row.result_date);
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    examTypeId: row.exam_type_id,
    ...(row.exam_diet_id ? { examDietId: row.exam_diet_id } : {}),
    examName: row.exam_name,
    resultStatus: row.result_status,
    ...(row.score ? { score: row.score } : {}),
    ...(resultDate ? { resultDate } : {}),
    importedByUserId: row.imported_by_user_id,
    sourceReference: row.source_reference,
    visibleToTrainee: row.visible_to_trainee,
  };
}

function examRecordToPassportResult(
  result: ExamResultRecord,
): ComplianceExamResult {
  return {
    examName: result.examName,
    resultStatus: result.resultStatus,
    ...(result.resultDate ? { dietDate: result.resultDate } : {}),
  };
}

function upsertById<T extends { id: string }>(items: T[] | undefined, item: T) {
  if (!items) return;
  const index = items.findIndex((current) => current.id === item.id);
  if (index === -1) items.push(item);
  else items[index] = item;
}

function isoDate(value: string | Date | null) {
  if (!value) return undefined;
  return value instanceof Date
    ? value.toISOString().slice(0, 10)
    : value.slice(0, 10);
}

function isoDateTime(value: string | Date | null) {
  if (!value) return undefined;
  return value instanceof Date ? value.toISOString() : value;
}

function exportJobFromRow(row: ExportJobRow): ExportJob {
  const completedAt = isoDateTime(row.completed_at);
  const file = exportFileArtifactFromRow(row);
  return {
    id: row.id,
    tenantId: row.tenant_id,
    requestedByUserId: row.requested_by_user_id,
    exportType: row.export_type,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    filters: row.filters_jsonb,
    status: row.status,
    ...(row.file_id ? { fileId: row.file_id } : {}),
    ...(file ? { file } : {}),
    requestedAt: isoDateTime(row.requested_at) ?? new Date(0).toISOString(),
    ...(completedAt ? { completedAt } : {}),
  };
}

function exportFileArtifactFromRow(row: ExportJobRow): ExportFileArtifact | undefined {
  if (
    !row.artifact_file_id ||
    !row.artifact_tenant_id ||
    !row.artifact_storage_provider ||
    !row.artifact_storage_key ||
    !row.artifact_original_filename ||
    !row.artifact_mime_type ||
    row.artifact_size_bytes === null ||
    !row.artifact_sha256_hash ||
    !row.artifact_virus_scan_status ||
    !row.artifact_created_by_user_id
  ) {
    return undefined;
  }

  return {
    id: row.artifact_file_id,
    tenantId: row.artifact_tenant_id,
    storageProvider: row.artifact_storage_provider,
    ...(row.artifact_storage_bucket
      ? { storageBucket: row.artifact_storage_bucket }
      : {}),
    storageKey: row.artifact_storage_key,
    originalFilename: row.artifact_original_filename,
    mimeType: row.artifact_mime_type,
    sizeBytes: row.artifact_size_bytes,
    sha256Hash: row.artifact_sha256_hash,
    virusScanStatus: row.artifact_virus_scan_status,
    createdByUserId: row.artifact_created_by_user_id,
  };
}

function exportAuditEventFromRow(row: ExportAuditEventRow): ExportAuditEvent {
  return {
    actorUserId: row.actor_user_id,
    action: row.action,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
  };
}
