import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  CertificationRecord,
  ExamDiet,
  ExamResultRecord,
  ExamType,
  ExportJob,
  ImportBatch,
  ImportMappingTemplate,
  ImportRow,
  MandatoryEvidenceItem,
} from "../types/index.js";

const { queries, fakePool } = vi.hoisted(() => {
  const queryLog: { text: string; params?: unknown[] }[] = [];
  return {
    queries: queryLog,
    fakePool: {
      async query(text: string, params?: unknown[]) {
        queryLog.push({ text, params });
        if (text.includes("from export_jobs")) {
          return {
            rows: [
              {
                id: "export_job_1",
                tenant_id: params?.[0],
                requested_by_user_id: "admin_1",
                export_type: "portfolio_pdf",
                resource_type: "portfolio",
                resource_id: "portfolio_1",
                filters_jsonb: { format: "pdf" },
                status: "queued",
                file_id: "10000000-0000-0000-0000-000000000397",
                requested_at: "2026-01-15T09:00:00.000Z",
                completed_at: "2026-01-15T09:05:00.000Z",
              },
            ],
          };
        }
        if (
          text.includes("from audit_events") &&
          text.includes("action = 'export'")
        ) {
          return { rows: [] };
        }
        if (text.includes("from exam_types")) {
          return {
            rows: [
              {
                id: "exam_type_1",
                tenant_id: params?.[0],
                code: "AKT",
                name: "Applied Knowledge Test",
                description: "RCGP applied knowledge exam result.",
                status: "active",
              },
            ],
          };
        }
        if (text.includes("from exam_diets")) {
          return {
            rows: [
              {
                id: "exam_diet_1",
                exam_type_id: "exam_type_1",
                diet_label: "Spring 2026",
                opens_on: "2026-01-15",
                closes_on: "2026-03-15",
                exam_date: "2026-04-15",
                results_release_date: "2026-05-01",
                status: "active",
              },
            ],
          };
        }
        if (text.includes("from exam_results")) {
          return { rows: [] };
        }
        if (text.includes("from mandatory_evidence_items")) {
          return {
            rows: [
              {
                id: "mandatory_evidence_1",
                tenant_id: params?.[0],
                programme_version_id: "programme_version_1",
                requirement_rule_id: "requirement_rule_1",
                name: "Basic Life Support",
                description: "Annual BLS certificate",
                renewal_interval_months: 12,
                accepted_activity_types_jsonb: ["certificate"],
                status: "active",
              },
            ],
          };
        }
        if (text.includes("from certification_records")) {
          return {
            rows: [
              {
                id: "certification_record_1",
                portfolio_id: params?.[0],
                mandatory_evidence_item_id: "mandatory_evidence_1",
                activity_id: "activity_1",
                certificate_name: "Basic Life Support",
                provider: "NHS Resuscitation Council",
                issued_on: "2026-01-15",
                expires_on: "2027-01-15",
                verification_status: "verified",
                verified_by_user_id: "admin_1",
              },
            ],
          };
        }
        if (text.includes("from portfolios")) {
          return { rows: [{ status: "read_only" }] };
        }
        if (text.includes("from import_mapping_templates")) {
          return {
            rows: [
              {
                id: "10000000-0000-0000-0000-000000000395",
                tenant_id: params?.[0],
                name: "Legacy activities CSV",
                import_type: "activities",
                column_mapping_jsonb: {
                  legacy_id: "sourceReference",
                  title: "title",
                },
                validation_rules_jsonb: { require: ["legacy_id", "title"] },
                status: "active",
              },
            ],
          };
        }
        if (text.includes("from import_batches")) {
          return {
            rows: [
              {
                id: "import_batch_1",
                tenant_id: params?.[0],
                import_type: "activities",
                source_system: "legacy_portfolio",
                uploaded_file_id: "10000000-0000-0000-0000-000000000396",
                mapping_template_id: "10000000-0000-0000-0000-000000000395",
                started_by_user_id: "admin_1",
                status: "completed",
                started_at: "2026-01-15T09:00:00.000Z",
                completed_at: "2026-01-15T09:05:00.000Z",
              },
            ],
          };
        }
        if (text.includes("from import_rows")) {
          return { rows: [] };
        }
        if (text.includes("from data_retention_policies")) {
          return { rows: [] };
        }
        return { rows: [] };
      },
    },
  };
});

vi.mock("@eportfolio/db", () => ({
  createPool: vi.fn(() => fakePool),
}));

describe("compliance repository exam fields", () => {
  beforeEach(() => {
    queries.length = 0;
  });

  it("hydrates exam type descriptions through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      examTypes: [],
      examDiets: [],
      examResults: [],
    });

    const state = await repo.listExamAdminState({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
    });

    expect(state.examTypes).toEqual([
      {
        id: "exam_type_1",
        tenantId: "tenant_1",
        code: "AKT",
        name: "Applied Knowledge Test",
        description: "RCGP applied knowledge exam result.",
        status: "active",
      },
    ]);
  });

  it("hydrates exam diet schedule fields through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      examTypes: [],
      examDiets: [],
      examResults: [],
    });

    const state = await repo.listExamAdminState({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
    });

    expect(state.examDiets).toEqual([
      {
        id: "exam_diet_1",
        examTypeId: "exam_type_1",
        dietLabel: "Spring 2026",
        opensOn: "2026-01-15",
        closesOn: "2026-03-15",
        examDate: "2026-04-15",
        resultsReleaseDate: "2026-05-01",
        status: "active",
      },
    ]);
  });

  it("persists exam type descriptions through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const examType: ExamType = {
      id: "exam_type_1",
      tenantId: "tenant_1",
      code: "AKT",
      name: "Applied Knowledge Test",
      description: "RCGP applied knowledge exam result.",
      status: "active",
    };
    const examDiet: ExamDiet = {
      id: "exam_diet_1",
      examTypeId: examType.id,
      dietLabel: "Spring 2026",
      opensOn: "2026-01-15",
      closesOn: "2026-03-15",
      examDate: "2026-04-15",
      resultsReleaseDate: "2026-05-01",
      status: "active",
    };
    const examResult: ExamResultRecord = {
      id: "exam_result_1",
      portfolioId: "portfolio_1",
      examTypeId: examType.id,
      examDietId: examDiet.id,
      examName: examType.name,
      resultStatus: "pass",
      score: "82%",
      resultDate: "2026-05-01",
      importedByUserId: "admin_1",
      sourceReference: "exam-board:AKT:2026-spring",
      visibleToTrainee: true,
    };
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      examTypes: [],
      examDiets: [],
      examResults: [],
    });

    await repo.saveExamResult({ examType, examDiet, examResult });
    const examTypeInsert = queries.find((query) =>
      query.text.includes("insert into exam_types"),
    );
    const examDietInsert = queries.find((query) =>
      query.text.includes("insert into exam_diets"),
    );

    expect(examTypeInsert?.params).toEqual([
      "exam_type_1",
      "tenant_1",
      "AKT",
      "Applied Knowledge Test",
      "RCGP applied knowledge exam result.",
      "active",
    ]);
    expect(examDietInsert?.params).toEqual([
      "exam_diet_1",
      "exam_type_1",
      "Spring 2026",
      "2026-01-15",
      "2026-03-15",
      "2026-04-15",
      "2026-05-01",
      "active",
    ]);
  });

  it("hydrates mandatory evidence linkage fields through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      mandatoryEvidenceItems: [],
      certificationRecords: [],
    });

    const state = await repo.listMandatoryEvidenceAdminState({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
    });

    expect(state.mandatoryEvidenceItems).toEqual([
      {
        id: "mandatory_evidence_1",
        tenantId: "tenant_1",
        programmeVersionId: "programme_version_1",
        requirementRuleId: "requirement_rule_1",
        name: "Basic Life Support",
        description: "Annual BLS certificate",
        renewalIntervalMonths: 12,
        acceptedActivityTypes: ["certificate"],
        status: "active",
      },
    ]);
    expect(state.certificationRecords).toEqual([
      {
        id: "certification_record_1",
        portfolioId: "portfolio_1",
        mandatoryEvidenceItemId: "mandatory_evidence_1",
        activityId: "activity_1",
        certificateName: "Basic Life Support",
        provider: "NHS Resuscitation Council",
        issuedOn: "2026-01-15",
        expiresOn: "2027-01-15",
        verificationStatus: "verified",
        verifiedByUserId: "admin_1",
      },
    ]);
  });

  it("persists mandatory evidence linkage fields through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const mandatoryEvidenceItem: MandatoryEvidenceItem = {
      id: "mandatory_evidence_1",
      tenantId: "tenant_1",
      programmeVersionId: "programme_version_1",
      requirementRuleId: "requirement_rule_1",
      name: "Basic Life Support",
      description: "Annual BLS certificate",
      renewalIntervalMonths: 12,
      acceptedActivityTypes: ["certificate"],
      status: "active",
    };
    const certificationRecord: CertificationRecord = {
      id: "certification_record_1",
      portfolioId: "portfolio_1",
      mandatoryEvidenceItemId: mandatoryEvidenceItem.id,
      activityId: "activity_1",
      certificateName: "Basic Life Support",
      provider: "NHS Resuscitation Council",
      issuedOn: "2026-01-15",
      expiresOn: "2027-01-15",
      verificationStatus: "verified",
      verifiedByUserId: "admin_1",
    };
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      mandatoryEvidenceItems: [],
      certificationRecords: [],
    });

    await repo.saveMandatoryEvidence({
      mandatoryEvidenceItem,
      certificationRecord,
    });
    const mandatoryEvidenceInsert = queries.find((query) =>
      query.text.includes("insert into mandatory_evidence_items"),
    );
    const certificationRecordInsert = queries.find((query) =>
      query.text.includes("insert into certification_records"),
    );

    expect(mandatoryEvidenceInsert?.params).toEqual([
      "mandatory_evidence_1",
      "tenant_1",
      "programme_version_1",
      "requirement_rule_1",
      "Basic Life Support",
      "Annual BLS certificate",
      12,
      ["certificate"],
      "active",
    ]);
    expect(certificationRecordInsert?.params).toEqual([
      "certification_record_1",
      "portfolio_1",
      "mandatory_evidence_1",
      "activity_1",
      "Basic Life Support",
      "NHS Resuscitation Council",
      "2026-01-15",
      "2027-01-15",
      "verified",
      "admin_1",
    ]);
  });

  it("hydrates import batch detail fields through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      importBatches: [],
      importRows: [],
    });

    const state = await repo.listImportAdminState({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      portfolioStatus: "active",
    });

    expect(state.batches).toEqual([
      {
        id: "import_batch_1",
        tenantId: "tenant_1",
        importType: "activities",
        sourceSystem: "legacy_portfolio",
        uploadedFileId: "10000000-0000-0000-0000-000000000396",
        mappingTemplateId: "10000000-0000-0000-0000-000000000395",
        startedByUserId: "admin_1",
        status: "completed",
        startedAt: "2026-01-15T09:00:00.000Z",
        completedAt: "2026-01-15T09:05:00.000Z",
      },
    ]);
  });

  it("hydrates import mapping templates through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      importBatches: [],
      importRows: [],
    });

    const state = await repo.listImportAdminState({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      portfolioStatus: "active",
    });

    expect(state.templates).toEqual([
      {
        id: "10000000-0000-0000-0000-000000000395",
        tenantId: "tenant_1",
        name: "Legacy activities CSV",
        importType: "activities",
        columnMapping: {
          legacy_id: "sourceReference",
          title: "title",
        },
        validationRules: { require: ["legacy_id", "title"] },
        status: "active",
      },
    ]);
  });

  it("persists import mapping templates through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const template: ImportMappingTemplate = {
      id: "import_template_1",
      tenantId: "tenant_1",
      name: "Activities CSV v2",
      importType: "activities",
      columnMapping: {
        legacy_id: "sourceReference",
        activity_title: "title",
      },
      validationRules: { require: ["legacy_id", "activity_title"] },
      status: "active",
    };
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      importTemplates: [],
    });

    await repo.saveImportMappingTemplate(template);
    const templateInsert = queries.find((query) =>
      query.text.includes("insert into import_mapping_templates"),
    );

    expect(templateInsert?.text).toContain("do update set");
    expect(templateInsert?.params).toEqual([
      "import_template_1",
      "tenant_1",
      "Activities CSV v2",
      "activities",
      {
        legacy_id: "sourceReference",
        activity_title: "title",
      },
      { require: ["legacy_id", "activity_title"] },
      "active",
    ]);
  });

  it("persists import batch detail fields through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const batch: ImportBatch = {
      id: "import_batch_1",
      tenantId: "tenant_1",
      importType: "activities",
      sourceSystem: "legacy_portfolio",
      uploadedFileId: "10000000-0000-0000-0000-000000000396",
      mappingTemplateId: "10000000-0000-0000-0000-000000000395",
      startedByUserId: "admin_1",
      status: "completed",
      startedAt: "2026-01-15T09:00:00.000Z",
      completedAt: "2026-01-15T09:05:00.000Z",
    };
    const rows: ImportRow[] = [
      {
        id: "import_row_1",
        importBatchId: batch.id,
        rowNumber: 2,
        sourceIdentifier: "legacy-001",
        raw: { legacy_id: "legacy-001" },
        mapped: { sourceReference: "legacy-001" },
        validationStatus: "valid",
        importStatus: "imported",
        targetResourceType: "activity",
      },
    ];
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      importBatches: [],
      importRows: [],
    });

    await repo.saveImport({ batch, rows });
    const importBatchInsert = queries.find((query) =>
      query.text.includes("insert into import_batches"),
    );

    expect(importBatchInsert?.params).toEqual([
      "import_batch_1",
      "tenant_1",
      "activities",
      "legacy_portfolio",
      "10000000-0000-0000-0000-000000000396",
      "10000000-0000-0000-0000-000000000395",
      "admin_1",
      "completed",
      "2026-01-15T09:00:00.000Z",
      "2026-01-15T09:05:00.000Z",
    ]);
    expect(importBatchInsert?.text).toContain("do update set");
  });

  it("persists rolled-back import row state through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const batch: ImportBatch = {
      id: "import_batch_1",
      tenantId: "tenant_1",
      importType: "activities",
      sourceSystem: "legacy_portfolio",
      startedByUserId: "admin_1",
      status: "rolled_back",
      startedAt: "2026-01-15T09:00:00.000Z",
      completedAt: "2026-01-15T09:05:00.000Z",
    };
    const rows: ImportRow[] = [
      {
        id: "import_row_1",
        importBatchId: batch.id,
        rowNumber: 2,
        sourceIdentifier: "legacy-001",
        raw: { legacy_id: "legacy-001" },
        mapped: { sourceReference: "legacy-001" },
        validationStatus: "valid",
        importStatus: "rolled_back",
        targetResourceType: "activity",
      },
    ];
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      importBatches: [],
      importRows: [],
    });

    await repo.saveImport({ batch, rows });
    const importRowInsert = queries.find((query) =>
      query.text.includes("insert into import_rows"),
    );

    expect(importRowInsert?.text).toContain("do update set");
    expect(importRowInsert?.params).toEqual([
      "import_row_1",
      "import_batch_1",
      2,
      "legacy-001",
      { legacy_id: "legacy-001" },
      { sourceReference: "legacy-001" },
      "valid",
      "rolled_back",
      null,
      "activity",
      null,
    ]);
  });

  it("persists ready staged import row state through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const batch: ImportBatch = {
      id: "import_batch_1",
      tenantId: "tenant_1",
      importType: "activities",
      sourceSystem: "legacy_portfolio",
      uploadedFileId: "10000000-0000-0000-0000-000000000396",
      mappingTemplateId: "10000000-0000-0000-0000-000000000395",
      startedByUserId: "admin_1",
      status: "ready",
      startedAt: "2026-01-15T09:00:00.000Z",
    };
    const rows: ImportRow[] = [
      {
        id: "import_row_1",
        importBatchId: batch.id,
        rowNumber: 2,
        sourceIdentifier: "legacy-staged-001",
        raw: { legacy_id: "legacy-staged-001", title: "Old CBD" },
        mapped: {
          sourceReference: "legacy-staged-001",
          title: "Old CBD",
        },
        validationStatus: "valid",
        importStatus: "pending",
      },
    ];
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
      importBatches: [],
      importRows: [],
    });

    await repo.saveImport({ batch, rows });
    const importBatchInsert = queries.find((query) =>
      query.text.includes("insert into import_batches"),
    );
    const importRowInsert = queries.find((query) =>
      query.text.includes("insert into import_rows"),
    );

    expect(importBatchInsert?.params).toEqual([
      "import_batch_1",
      "tenant_1",
      "activities",
      "legacy_portfolio",
      "10000000-0000-0000-0000-000000000396",
      "10000000-0000-0000-0000-000000000395",
      "admin_1",
      "ready",
      "2026-01-15T09:00:00.000Z",
      null,
    ]);
    expect(importRowInsert?.params).toEqual([
      "import_row_1",
      "import_batch_1",
      2,
      "legacy-staged-001",
      { legacy_id: "legacy-staged-001", title: "Old CBD" },
      { sourceReference: "legacy-staged-001", title: "Old CBD" },
      "valid",
      "pending",
      null,
      null,
      null,
    ]);
  });

  it("hydrates export job detail fields through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
    });

    const state = await repo.listExports("tenant_1");

    expect(state.jobs).toEqual([
      {
        id: "export_job_1",
        tenantId: "tenant_1",
        requestedByUserId: "admin_1",
        exportType: "portfolio_pdf",
        resourceType: "portfolio",
        resourceId: "portfolio_1",
        filters: { format: "pdf" },
        status: "queued",
        fileId: "10000000-0000-0000-0000-000000000397",
        requestedAt: "2026-01-15T09:00:00.000Z",
        completedAt: "2026-01-15T09:05:00.000Z",
      },
    ]);
  });

  it("persists export job detail fields through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const job: ExportJob = {
      id: "export_job_1",
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "portfolio_pdf",
      resourceType: "portfolio",
      resourceId: "portfolio_1",
      filters: { format: "pdf" },
      status: "queued",
      fileId: "10000000-0000-0000-0000-000000000397",
      requestedAt: "2026-01-15T09:00:00.000Z",
      completedAt: "2026-01-15T09:05:00.000Z",
    };
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
    });

    await repo.saveExport({
      job,
      auditEvent: {
        actorUserId: "admin_1",
        action: "export",
        resourceType: "portfolio",
        resourceId: "portfolio_1",
      },
    });
    const exportJobInsert = queries.find((query) =>
      query.text.includes("insert into export_jobs"),
    );

    expect(exportJobInsert?.params).toEqual([
      "export_job_1",
      "tenant_1",
      "admin_1",
      "portfolio_pdf",
      "portfolio",
      "portfolio_1",
      { format: "pdf" },
      "queued",
      "10000000-0000-0000-0000-000000000397",
      "2026-01-15T09:00:00.000Z",
      "2026-01-15T09:05:00.000Z",
    ]);
  });

  it("persists audit log export jobs through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const job: ExportJob = {
      id: "export_job_audit_1",
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "audit_log",
      resourceType: "audit_log",
      resourceId: "tenant_1",
      filters: { actions: ["export", "read"] },
      status: "queued",
      requestedAt: "2026-01-15T10:00:00.000Z",
    };
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
    });

    await repo.saveExport({
      job,
      auditEvent: {
        actorUserId: "admin_1",
        action: "export",
        resourceType: "audit_log",
        resourceId: "tenant_1",
      },
    });
    const exportJobInsert = queries.find((query) =>
      query.text.includes("insert into export_jobs"),
    );
    const auditEventInsert = queries.find((query) =>
      query.text.includes("insert into audit_events"),
    );

    expect(exportJobInsert?.params).toEqual([
      "export_job_audit_1",
      "tenant_1",
      "admin_1",
      "audit_log",
      "audit_log",
      "tenant_1",
      { actions: ["export", "read"] },
      "queued",
      null,
      "2026-01-15T10:00:00.000Z",
      null,
    ]);
    expect(auditEventInsert?.params).toEqual([
      "tenant_1",
      "admin_1",
      "export",
      "audit_log",
      "tenant_1",
      {
        exportJobId: "export_job_audit_1",
        filters: { actions: ["export", "read"] },
      },
    ]);
  });

  it("upserts completed export job state without duplicating export audit", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const job: ExportJob = {
      id: "export_job_1",
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "portfolio_pdf",
      resourceType: "portfolio",
      resourceId: "portfolio_1",
      filters: { format: "pdf" },
      status: "completed",
      fileId: "10000000-0000-0000-0000-000000000397",
      requestedAt: "2026-01-15T09:00:00.000Z",
      completedAt: "2026-01-15T09:05:00.000Z",
    };
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
    });

    await repo.saveExportJob(job);
    const exportJobInsert = queries.find((query) =>
      query.text.includes("insert into export_jobs"),
    );

    expect(exportJobInsert?.text).toContain("do update set");
    expect(exportJobInsert?.params).toEqual([
      "export_job_1",
      "tenant_1",
      "admin_1",
      "portfolio_pdf",
      "portfolio",
      "portfolio_1",
      { format: "pdf" },
      "completed",
      "10000000-0000-0000-0000-000000000397",
      "2026-01-15T09:00:00.000Z",
      "2026-01-15T09:05:00.000Z",
    ]);
    expect(
      queries.some((query) => query.text.includes("insert into audit_events")),
    ).toBe(false);
  });

  it("upserts failed export job state without file metadata", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
    });

    await repo.saveExportJob({
      id: "export_job_1",
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "arcp_pack",
      resourceType: "arcp_event",
      resourceId: "arcp_event_1",
      status: "failed",
      requestedAt: "2026-01-15T09:00:00.000Z",
      completedAt: "2026-01-15T09:05:00.000Z",
    });
    const exportJobInsert = queries.find((query) =>
      query.text.includes("insert into export_jobs"),
    );

    expect(exportJobInsert?.params).toEqual([
      "export_job_1",
      "tenant_1",
      "admin_1",
      "arcp_pack",
      "arcp_event",
      "arcp_event_1",
      {},
      "failed",
      null,
      "2026-01-15T09:00:00.000Z",
      "2026-01-15T09:05:00.000Z",
    ]);
    expect(
      queries.some((query) => query.text.includes("insert into files")),
    ).toBe(false);
  });

  it("upserts retried export job state with cleared terminal metadata", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
    });

    await repo.saveExportJob({
      id: "export_job_1",
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "arcp_pack",
      resourceType: "arcp_event",
      resourceId: "arcp_event_1",
      status: "queued",
      requestedAt: "2026-01-15T10:00:00.000Z",
    });
    const exportJobInsert = queries.find((query) =>
      query.text.includes("insert into export_jobs"),
    );

    expect(exportJobInsert?.params).toEqual([
      "export_job_1",
      "tenant_1",
      "admin_1",
      "arcp_pack",
      "arcp_event",
      "arcp_event_1",
      {},
      "queued",
      null,
      "2026-01-15T10:00:00.000Z",
      null,
    ]);
    expect(
      queries.some((query) => query.text.includes("insert into files")),
    ).toBe(false);
  });

  it("persists export file artifacts before linking completed export jobs", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
    });

    await repo.saveExportJob({
      id: "export_job_1",
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "portfolio_pdf",
      resourceType: "portfolio",
      resourceId: "portfolio_1",
      status: "completed",
      fileId: "10000000-0000-0000-0000-000000000397",
      file: {
        id: "10000000-0000-0000-0000-000000000397",
        tenantId: "tenant_1",
        storageProvider: "runtime",
        storageKey: "runtime/exports/export_job_1/portfolio-export.pdf",
        originalFilename: "portfolio-export.pdf",
        mimeType: "application/pdf",
        sizeBytes: 128,
        sha256Hash:
          "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        virusScanStatus: "not_required",
        createdByUserId: "admin_1",
      },
      requestedAt: "2026-01-15T09:00:00.000Z",
      completedAt: "2026-01-15T09:05:00.000Z",
    });

    const fileInsert = queries.find((query) =>
      query.text.includes("insert into files"),
    );
    const exportJobInsert = queries.find((query) =>
      query.text.includes("insert into export_jobs"),
    );

    expect(fileInsert?.params).toEqual([
      "10000000-0000-0000-0000-000000000397",
      "tenant_1",
      "runtime",
      null,
      "runtime/exports/export_job_1/portfolio-export.pdf",
      "portfolio-export.pdf",
      "application/pdf",
      128,
      "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "not_required",
      "admin_1",
    ]);
    expect(exportJobInsert?.params?.[8]).toBe(
      "10000000-0000-0000-0000-000000000397",
    );
  });

  it("persists portfolio ZIP export artifacts through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
    });

    await repo.saveExportJob({
      id: "export_job_zip_1",
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "portfolio_zip",
      resourceType: "portfolio",
      resourceId: "portfolio_1",
      filters: { includeAttachments: true },
      status: "completed",
      fileId: "10000000-0000-0000-0000-000000000405",
      file: {
        id: "10000000-0000-0000-0000-000000000405",
        tenantId: "tenant_1",
        storageProvider: "runtime",
        storageKey: "runtime/exports/export_job_zip_1/portfolio-export.zip",
        originalFilename: "portfolio-export.zip",
        mimeType: "application/zip",
        sizeBytes: 256,
        sha256Hash:
          "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        virusScanStatus: "not_required",
        createdByUserId: "admin_1",
      },
      requestedAt: "2026-01-15T09:00:00.000Z",
      completedAt: "2026-01-15T09:05:00.000Z",
    });

    const fileInsert = queries.find((query) =>
      query.text.includes("insert into files"),
    );
    const exportJobInsert = queries.find((query) =>
      query.text.includes("insert into export_jobs"),
    );

    expect(fileInsert?.params).toEqual([
      "10000000-0000-0000-0000-000000000405",
      "tenant_1",
      "runtime",
      null,
      "runtime/exports/export_job_zip_1/portfolio-export.zip",
      "portfolio-export.zip",
      "application/zip",
      256,
      "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "not_required",
      "admin_1",
    ]);
    expect(exportJobInsert?.params).toEqual([
      "export_job_zip_1",
      "tenant_1",
      "admin_1",
      "portfolio_zip",
      "portfolio",
      "portfolio_1",
      { includeAttachments: true },
      "completed",
      "10000000-0000-0000-0000-000000000405",
      "2026-01-15T09:00:00.000Z",
      "2026-01-15T09:05:00.000Z",
    ]);
  });

  it("persists CSV report export artifacts through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
    });

    await repo.saveExportJob({
      id: "export_job_csv_1",
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "csv_report",
      resourceType: "portfolio",
      resourceId: "portfolio_1",
      filters: {
        reportKey: "portfolio_activity_summary",
        includeHeaders: true,
      },
      status: "completed",
      fileId: "10000000-0000-0000-0000-000000000406",
      file: {
        id: "10000000-0000-0000-0000-000000000406",
        tenantId: "tenant_1",
        storageProvider: "runtime",
        storageKey: "runtime/exports/export_job_csv_1/report.csv",
        originalFilename: "report.csv",
        mimeType: "text/csv",
        sizeBytes: 96,
        sha256Hash:
          "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
        virusScanStatus: "not_required",
        createdByUserId: "admin_1",
      },
      requestedAt: "2026-01-15T09:00:00.000Z",
      completedAt: "2026-01-15T09:05:00.000Z",
    });

    const fileInsert = queries.find((query) =>
      query.text.includes("insert into files"),
    );
    const exportJobInsert = queries.find((query) =>
      query.text.includes("insert into export_jobs"),
    );

    expect(fileInsert?.params).toEqual([
      "10000000-0000-0000-0000-000000000406",
      "tenant_1",
      "runtime",
      null,
      "runtime/exports/export_job_csv_1/report.csv",
      "report.csv",
      "text/csv",
      96,
      "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
      "not_required",
      "admin_1",
    ]);
    expect(exportJobInsert?.params).toEqual([
      "export_job_csv_1",
      "tenant_1",
      "admin_1",
      "csv_report",
      "portfolio",
      "portfolio_1",
      {
        reportKey: "portfolio_activity_summary",
        includeHeaders: true,
      },
      "completed",
      "10000000-0000-0000-0000-000000000406",
      "2026-01-15T09:00:00.000Z",
      "2026-01-15T09:05:00.000Z",
    ]);
  });

  it("persists ARCP pack export artifacts through Postgres adapters", async () => {
    const { createComplianceRepo } = await import("../repo/index.js");
    const repo = createComplianceRepo({
      databaseUrl: "postgres://example/eportfolio",
      exportJobs: [],
      auditEvents: [],
    });

    await repo.saveExportJob({
      id: "export_job_arcp_pack_1",
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "arcp_pack",
      resourceType: "arcp_event",
      resourceId: "arcp_event_1",
      filters: {
        arcpEventId: "arcp_event_1",
        packageStatus: "frozen",
        includedActivityCount: 3,
      },
      status: "completed",
      fileId: "10000000-0000-0000-0000-000000000407",
      file: {
        id: "10000000-0000-0000-0000-000000000407",
        tenantId: "tenant_1",
        storageProvider: "runtime",
        storageKey: "runtime/exports/export_job_arcp_pack_1/arcp-pack.json",
        originalFilename: "arcp-pack.json",
        mimeType: "application/json",
        sizeBytes: 192,
        sha256Hash:
          "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
        virusScanStatus: "not_required",
        createdByUserId: "admin_1",
      },
      requestedAt: "2026-01-15T09:00:00.000Z",
      completedAt: "2026-01-15T09:05:00.000Z",
    });

    const fileInsert = queries.find((query) =>
      query.text.includes("insert into files"),
    );
    const exportJobInsert = queries.find((query) =>
      query.text.includes("insert into export_jobs"),
    );

    expect(fileInsert?.params).toEqual([
      "10000000-0000-0000-0000-000000000407",
      "tenant_1",
      "runtime",
      null,
      "runtime/exports/export_job_arcp_pack_1/arcp-pack.json",
      "arcp-pack.json",
      "application/json",
      192,
      "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
      "not_required",
      "admin_1",
    ]);
    expect(exportJobInsert?.params).toEqual([
      "export_job_arcp_pack_1",
      "tenant_1",
      "admin_1",
      "arcp_pack",
      "arcp_event",
      "arcp_event_1",
      {
        arcpEventId: "arcp_event_1",
        packageStatus: "frozen",
        includedActivityCount: 3,
      },
      "completed",
      "10000000-0000-0000-0000-000000000407",
      "2026-01-15T09:00:00.000Z",
      "2026-01-15T09:05:00.000Z",
    ]);
  });
});
