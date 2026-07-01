import { describe, expect, it } from "vitest";
import {
  createDemoExamResult,
  createDemoArchiveJob,
  completeExportJob,
  completeArchiveJob,
  completeImportBatch,
  completeImportValidation,
  createExportFileArtifact,
  createImportMappingTemplate,
  failExportJob,
  failArchiveJob,
  retryArchiveJob,
  createDemoMandatoryEvidence,
  createUploadedCertificateEvidence,
  createDemoTrainingTimeRecord,
  createArcpReadinessDashboard,
  createCompliancePassport,
  createLegacyImportBatch,
  createUploadedLegacyImportBatch,
  parseCsvImportRows,
  retryExportJob,
  requestExport,
  rollbackImportBatch,
  startImportBatch,
  startImportValidation,
} from "../service/index.js";

describe("compliance imports and exports", () => {
  it("preserves source references for imported CSV rows", () => {
    expect(
      parseCsvImportRows({
        csv: "legacy_id,result\nabc,pass",
        sourceSystem: "legacy_portfolio",
        sourceReferenceColumn: "legacy_id",
        columnMapping: { result: "resultStatus" },
      }),
    ).toEqual([
      {
        rowNumber: 2,
        sourceIdentifier: "abc",
        raw: { legacy_id: "abc", result: "pass" },
        mapped: { resultStatus: "pass" },
        sourceSystem: "legacy_portfolio",
        sourceReference: "abc",
      },
    ]);
  });

  it("requires export permission and emits an audit event", () => {
    const request = {
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "portfolio_pdf" as const,
      resourceType: "portfolio" as const,
      resourceId: "11111111-1111-1111-1111-111111111111",
    };

    expect(() => requestExport({ request, bindings: [], grants: [] })).toThrow(
      "Export permission is required.",
    );
    expect(
      requestExport({
        request,
        bindings: [],
        grants: [
          {
            granteeUserId: "admin_1",
            resourceType: "portfolio",
            resourceId: request.resourceId,
            permissionKey: "portfolio.export",
            status: "active",
          },
        ],
      }).auditEvent,
    ).toEqual({
      actorUserId: "admin_1",
      action: "export",
      resourceType: "portfolio",
      resourceId: request.resourceId,
    });
  });

  it("supports scoped ARCP pack export metadata", () => {
    const request = {
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "arcp_pack" as const,
      resourceType: "arcp_event" as const,
      resourceId: "22222222-2222-2222-2222-222222222222",
      filters: {
        arcpEventId: "22222222-2222-2222-2222-222222222222",
        includedActivityCount: 2,
      },
    };

    const result = requestExport({
      request,
      bindings: [],
      grants: [
        {
          granteeUserId: "admin_1",
          resourceType: "arcp_event",
          resourceId: request.resourceId,
          permissionKey: "arcp_event.export",
          status: "active",
        },
      ],
    });

    expect(result.job.exportType).toBe("arcp_pack");
    expect(result.job.resourceType).toBe("arcp_event");
    expect(result.job.filters).toEqual(request.filters);
    expect(result.job.requestedAt).toEqual(expect.any(String));
    expect(result.auditEvent).toEqual({
      actorUserId: "admin_1",
      action: "export",
      resourceType: "arcp_event",
      resourceId: request.resourceId,
    });
  });

  it("requires tenant-scoped permission for audit log exports", () => {
    const request = {
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "audit_log" as const,
      resourceType: "audit_log" as const,
      resourceId: "tenant_1",
      filters: {
        actions: ["export", "read"],
      },
    };

    expect(() => requestExport({ request, bindings: [], grants: [] })).toThrow(
      "Export permission is required.",
    );

    const result = requestExport({
      request,
      bindings: [],
      grants: [
        {
          granteeUserId: "admin_1",
          resourceType: "tenant",
          resourceId: "tenant_1",
          permissionKey: "audit_log.export",
          status: "active",
        },
      ],
    });

    expect(result.job).toMatchObject({
      exportType: "audit_log",
      resourceType: "audit_log",
      resourceId: "tenant_1",
      status: "queued",
      filters: { actions: ["export", "read"] },
    });
    expect(result.auditEvent).toEqual({
      actorUserId: "admin_1",
      action: "export",
      resourceType: "audit_log",
      resourceId: "tenant_1",
    });
  });

  it("supports portfolio ZIP export metadata", () => {
    const request = {
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "portfolio_zip" as const,
      resourceType: "portfolio" as const,
      resourceId: "11111111-1111-1111-1111-111111111111",
      filters: {
        includeAttachments: true,
        includeAuditTrail: true,
      },
    };

    const result = requestExport({
      request,
      bindings: [],
      grants: [
        {
          granteeUserId: "admin_1",
          resourceType: "portfolio",
          resourceId: request.resourceId,
          permissionKey: "portfolio.export",
          status: "active",
        },
      ],
    });

    expect(result.job).toMatchObject({
      exportType: "portfolio_zip",
      resourceType: "portfolio",
      resourceId: request.resourceId,
      status: "queued",
      filters: {
        includeAttachments: true,
        includeAuditTrail: true,
      },
    });
    expect(result.auditEvent).toEqual({
      actorUserId: "admin_1",
      action: "export",
      resourceType: "portfolio",
      resourceId: request.resourceId,
    });
  });

  it("supports CSV report export metadata", () => {
    const request = {
      tenantId: "tenant_1",
      requestedByUserId: "admin_1",
      exportType: "csv_report" as const,
      resourceType: "portfolio" as const,
      resourceId: "11111111-1111-1111-1111-111111111111",
      filters: {
        reportKey: "portfolio_activity_summary",
        includeHeaders: true,
      },
    };

    const result = requestExport({
      request,
      bindings: [],
      grants: [
        {
          granteeUserId: "admin_1",
          resourceType: "portfolio",
          resourceId: request.resourceId,
          permissionKey: "portfolio.export",
          status: "active",
        },
      ],
    });

    expect(result.job).toMatchObject({
      exportType: "csv_report",
      resourceType: "portfolio",
      resourceId: request.resourceId,
      status: "queued",
      filters: {
        reportKey: "portfolio_activity_summary",
        includeHeaders: true,
      },
    });
    expect(result.auditEvent).toEqual({
      actorUserId: "admin_1",
      action: "export",
      resourceType: "portfolio",
      resourceId: request.resourceId,
    });
  });

  it("marks queued export jobs completed with a file id", () => {
    const file = createExportFileArtifact({
      tenantId: "tenant_1",
      exportJobId: "export_job_1",
      exportType: "portfolio_pdf",
      createdByUserId: "admin_1",
      content: "export bytes",
      originalFilename: "portfolio-export.pdf",
      mimeType: "application/pdf",
    });
    const completed = completeExportJob({
      job: {
        id: "export_job_1",
        tenantId: "tenant_1",
        requestedByUserId: "admin_1",
        exportType: "portfolio_pdf",
        resourceType: "portfolio",
        resourceId: "11111111-1111-1111-1111-111111111111",
        status: "queued",
        requestedAt: "2026-06-29T14:00:00.000Z",
      },
      file,
      completedAt: new Date("2026-06-29T15:00:00.000Z"),
    });

    expect(completed).toMatchObject({
      id: "export_job_1",
      status: "completed",
      fileId: file.id,
      file: {
        originalFilename: "portfolio-export.pdf",
        mimeType: "application/pdf",
        sizeBytes: 12,
        virusScanStatus: "not_required",
        createdByUserId: "admin_1",
      },
      completedAt: "2026-06-29T15:00:00.000Z",
    });
    expect(completed.file?.sha256Hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it("marks queued export jobs failed", () => {
    const failed = failExportJob(
      {
        id: "export_job_1",
        tenantId: "tenant_1",
        requestedByUserId: "admin_1",
        exportType: "arcp_pack",
        resourceType: "arcp_event",
        resourceId: "22222222-2222-2222-2222-222222222222",
        status: "queued",
        requestedAt: "2026-06-29T14:00:00.000Z",
      },
      new Date("2026-06-29T15:15:00.000Z"),
    );

    expect(failed).toMatchObject({
      id: "export_job_1",
      status: "failed",
      completedAt: "2026-06-29T15:15:00.000Z",
    });
  });

  it("retries failed export jobs without stale terminal metadata", () => {
    const retried = retryExportJob(
      {
        id: "export_job_1",
        tenantId: "tenant_1",
        requestedByUserId: "admin_1",
        exportType: "arcp_pack",
        resourceType: "arcp_event",
        resourceId: "22222222-2222-2222-2222-222222222222",
        status: "failed",
        fileId: "10000000-0000-0000-0000-000000000397",
        file: createExportFileArtifact({
          tenantId: "tenant_1",
          exportJobId: "export_job_1",
          exportType: "arcp_pack",
          createdByUserId: "admin_1",
        }),
        requestedAt: "2026-06-29T14:00:00.000Z",
        completedAt: "2026-06-29T15:15:00.000Z",
      },
      new Date("2026-06-29T16:00:00.000Z"),
    );

    expect(retried).toMatchObject({
      id: "export_job_1",
      status: "queued",
      requestedAt: "2026-06-29T16:00:00.000Z",
    });
    expect(retried.completedAt).toBeUndefined();
    expect(retried.fileId).toBeUndefined();
    expect(retried.file).toBeUndefined();
  });

  it("creates a completed legacy import batch with imported rows", () => {
    const result = createLegacyImportBatch({
      tenantId: "tenant_1",
      startedByUserId: "admin_1",
      csv: "legacy_id,title\nlegacy-001,Old CBD",
      sourceSystem: "legacy_portfolio",
      sourceReferenceColumn: "legacy_id",
      columnMapping: { legacy_id: "sourceReference", title: "title" },
    });

    expect(result.batch.status).toBe("completed");
    expect(result.batch.mappingTemplateId).toBe(
      "10000000-0000-0000-0000-000000000395",
    );
    expect(result.rows).toMatchObject([
      {
        importBatchId: result.batch.id,
        sourceIdentifier: "legacy-001",
        validationStatus: "valid",
        importStatus: "imported",
        targetResourceType: "activity",
      },
    ]);
  });

  it("creates import mapping templates with validation rules", () => {
    const template = createImportMappingTemplate({
      id: "template_1",
      tenantId: "tenant_1",
      name: "  Activities CSV v2  ",
      importType: " activities ",
      columnMapping: {
        " legacy_id ": " sourceReference ",
        title: "title",
        result: "resultStatus",
        "": "ignored",
      },
      validationRules: { require: [" legacy_id ", "title", ""] },
    });

    expect(template).toEqual({
      id: "template_1",
      tenantId: "tenant_1",
      name: "Activities CSV v2",
      importType: "activities",
      columnMapping: {
        legacy_id: "sourceReference",
        title: "title",
        result: "resultStatus",
      },
      validationRules: { require: ["legacy_id", "title"] },
      status: "active",
    });
  });

  it("rejects import mapping templates with unmapped required columns", () => {
    expect(() =>
      createImportMappingTemplate({
        tenantId: "tenant_1",
        name: "Activities CSV",
        importType: "activities",
        columnMapping: { legacy_id: "sourceReference" },
        validationRules: { require: ["legacy_id", "title"] },
      }),
    ).toThrow("Import validation rules must reference mapped columns.");
  });

  it("validates uploaded import batches before importing rows", () => {
    const uploaded = createUploadedLegacyImportBatch({
      tenantId: "tenant_1",
      startedByUserId: "admin_1",
      csv: "legacy_id,title,result\nlegacy-staged-001,Legacy CBD evidence,pass",
      sourceSystem: "legacy_portfolio",
      sourceReferenceColumn: "legacy_id",
      columnMapping: {
        legacy_id: "sourceReference",
        title: "title",
        result: "resultStatus",
      },
    });
    const validating = startImportValidation(uploaded);
    const ready = completeImportValidation({
      ...validating,
      requiredMappedFields: ["sourceReference", "title"],
    });
    const importing = startImportBatch(ready);
    const completed = completeImportBatch({
      ...importing,
      completedAt: new Date("2026-06-29T15:00:00.000Z"),
    });

    expect(uploaded.batch.status).toBe("uploaded");
    expect(validating.batch.status).toBe("validating");
    expect(ready.batch.status).toBe("ready");
    expect(ready.rows).toMatchObject([
      {
        sourceIdentifier: "legacy-staged-001",
        validationStatus: "valid",
        importStatus: "pending",
      },
    ]);
    expect(importing.batch.status).toBe("importing");
    expect(completed.batch).toMatchObject({
      status: "completed",
      completedAt: "2026-06-29T15:00:00.000Z",
    });
    expect(completed.rows).toMatchObject([
      {
        sourceIdentifier: "legacy-staged-001",
        validationStatus: "valid",
        importStatus: "imported",
        targetResourceType: "activity",
      },
    ]);
  });

  it("fails import validation when required mapped fields are blank", () => {
    const uploaded = createUploadedLegacyImportBatch({
      tenantId: "tenant_1",
      startedByUserId: "admin_1",
      csv: "legacy_id,title,result\nlegacy-staged-err-001,,pass",
      sourceSystem: "legacy_portfolio",
      sourceReferenceColumn: "legacy_id",
      columnMapping: {
        legacy_id: "sourceReference",
        title: "title",
        result: "resultStatus",
      },
    });
    const validating = startImportValidation(uploaded);
    const failed = completeImportValidation({
      ...validating,
      requiredMappedFields: ["sourceReference", "title"],
      validatedAt: new Date("2026-06-29T15:10:00.000Z"),
    });

    expect(failed.batch).toMatchObject({
      status: "failed",
      completedAt: "2026-06-29T15:10:00.000Z",
    });
    expect(failed.rows).toMatchObject([
      {
        sourceIdentifier: "legacy-staged-err-001",
        validationStatus: "invalid",
        importStatus: "failed",
        errorMessage: "Missing required title for imported activity.",
      },
    ]);
    expect(() => startImportBatch(failed)).toThrow(
      "Only ready import batches can start import.",
    );
  });

  it("rolls back completed import batches and imported rows", () => {
    const result = createLegacyImportBatch({
      tenantId: "tenant_1",
      startedByUserId: "admin_1",
      csv: "legacy_id,title\nlegacy-001,Old CBD",
      sourceSystem: "legacy_portfolio",
      sourceReferenceColumn: "legacy_id",
      columnMapping: { legacy_id: "sourceReference", title: "title" },
    });

    const rolledBack = rollbackImportBatch({
      ...result,
      rolledBackAt: new Date("2026-06-29T15:00:00.000Z"),
    });

    expect(rolledBack.batch).toMatchObject({
      id: result.batch.id,
      status: "rolled_back",
      completedAt: "2026-06-29T15:00:00.000Z",
    });
    expect(rolledBack.rows).toMatchObject([
      {
        id: result.rows[0].id,
        importStatus: "rolled_back",
        targetResourceType: "activity",
      },
    ]);
    expect(rolledBack.rows[0].targetResourceId).toBeUndefined();
  });

  it("creates a trainee-visible imported exam result", () => {
    const result = createDemoExamResult({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      importedByUserId: "admin_1",
    });

    expect(result.examType.code).toBe("AKT");
    expect(result.examType.description).toBe(
      "RCGP applied knowledge exam result.",
    );
    expect(result.examDiet).toMatchObject({
      dietLabel: "Spring 2026",
      opensOn: "2026-01-15",
      closesOn: "2026-03-15",
      examDate: "2026-04-15",
      resultsReleaseDate: "2026-05-01",
    });
    expect(result.examResult).toMatchObject({
      portfolioId: "portfolio_1",
      examName: "Applied Knowledge Test",
      resultStatus: "pass",
      visibleToTrainee: true,
    });
  });

  it("queues a demo archive job without mutating the resource", () => {
    const job = createDemoArchiveJob({
      tenantId: "tenant_1",
      resourceType: "portfolio",
      resourceId: "11111111-1111-1111-1111-111111111111",
    });

    expect(job).toMatchObject({
      tenantId: "tenant_1",
      resourceType: "portfolio",
      resourceId: "11111111-1111-1111-1111-111111111111",
      status: "queued",
    });
    expect(job.startedAt).toBeDefined();
  });

  it("marks queued archive jobs completed", () => {
    const completed = completeArchiveJob(
      {
        id: "job_1",
        tenantId: "tenant_1",
        resourceType: "portfolio",
        resourceId: "11111111-1111-1111-1111-111111111111",
        status: "queued",
      },
      new Date("2026-06-29T15:00:00.000Z"),
    );

    expect(completed).toMatchObject({
      id: "job_1",
      status: "completed",
      completedAt: "2026-06-29T15:00:00.000Z",
    });
  });

  it("marks queued archive jobs failed", () => {
    const failed = failArchiveJob(
      {
        id: "job_1",
        tenantId: "tenant_1",
        resourceType: "portfolio",
        resourceId: "11111111-1111-1111-1111-111111111111",
        status: "queued",
      },
      new Date("2026-06-29T15:30:00.000Z"),
    );

    expect(failed).toMatchObject({
      id: "job_1",
      status: "failed",
      completedAt: "2026-06-29T15:30:00.000Z",
    });
  });

  it("retries failed archive jobs", () => {
    const retried = retryArchiveJob(
      {
        id: "job_1",
        tenantId: "tenant_1",
        resourceType: "portfolio",
        resourceId: "11111111-1111-1111-1111-111111111111",
        status: "failed",
        completedAt: "2026-06-29T15:30:00.000Z",
      },
      new Date("2026-06-29T16:00:00.000Z"),
    );

    expect(retried).toMatchObject({
      id: "job_1",
      status: "queued",
      startedAt: "2026-06-29T16:00:00.000Z",
    });
    expect(retried.completedAt).toBeUndefined();
  });

  it("uses verified certificates as mandatory evidence", () => {
    const result = createDemoMandatoryEvidence({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      verifiedByUserId: "admin_1",
      programmeVersionId: "programme_version_1",
      requirementRuleId: "requirement_rule_1",
      activityId: "activity_1",
    });

    const passport = createCompliancePassport({
      portfolioId: "portfolio_1",
      activities: [],
      mandatoryEvidence: [
        {
          key: result.mandatoryEvidenceItem.id,
          label: result.mandatoryEvidenceItem.name,
          acceptedActivityTypes:
            result.mandatoryEvidenceItem.acceptedActivityTypes,
        },
      ],
      certificates: [
        {
          name: result.certificationRecord.certificateName,
          status: result.certificationRecord.verificationStatus,
          mandatoryEvidenceItemId:
            result.certificationRecord.mandatoryEvidenceItemId,
        },
      ],
    });

    expect(passport.mandatoryItems[0]).toMatchObject({
      label: "Basic Life Support",
      status: "complete",
      evidenceCount: 1,
    });
    expect(result.mandatoryEvidenceItem).toMatchObject({
      programmeVersionId: "programme_version_1",
      requirementRuleId: "requirement_rule_1",
    });
    expect(result.certificationRecord.activityId).toBe("activity_1");
  });

  it("creates uploaded certificate evidence for mandatory evidence", () => {
    const result = createUploadedCertificateEvidence({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      certificateName: "Basic Life Support",
      provider: "NHS Resuscitation Council",
      issuedOn: "2026-01-15",
      expiresOn: "2027-01-15",
      verificationStatus: "verified",
      verifiedByUserId: "trainee_1",
      programmeVersionId: "programme_version_1",
      requirementRuleId: "requirement_rule_1",
      activityId: "activity_1",
    });

    expect(result.mandatoryEvidenceItem).toMatchObject({
      name: "Basic Life Support",
      programmeVersionId: "programme_version_1",
      requirementRuleId: "requirement_rule_1",
      acceptedActivityTypes: ["certificate"],
      status: "active",
    });
    expect(result.certificationRecord).toMatchObject({
      portfolioId: "portfolio_1",
      mandatoryEvidenceItemId: result.mandatoryEvidenceItem.id,
      activityId: "activity_1",
      certificateName: "Basic Life Support",
      provider: "NHS Resuscitation Council",
      issuedOn: "2026-01-15",
      expiresOn: "2027-01-15",
      verificationStatus: "verified",
      verifiedByUserId: "trainee_1",
    });
  });

  it("creates an approved LTFT training time record", () => {
    expect(
      createDemoTrainingTimeRecord({
        portfolioId: "portfolio_1",
        approvedByUserId: "admin_1",
      }),
    ).toMatchObject({
      portfolioId: "portfolio_1",
      recordType: "ltft",
      percentage: 80,
      status: "active",
    });
  });

  it("builds an ARCP readiness dashboard from a complete passport", () => {
    const passport = createCompliancePassport({
      portfolioId: "portfolio_1",
      generatedAt: "2026-06-29T10:00:00.000Z",
      activities: [
        {
          activityType: "case_log",
          submissionStatus: "submitted",
        },
      ],
      mandatoryEvidence: [
        {
          key: "case-log",
          label: "Case log evidence",
          acceptedActivityTypes: ["case_log"],
        },
      ],
      certificates: [{ name: "BLS", status: "verified" }],
      examResults: [{ examName: "AKT", resultStatus: "pass" }],
      trainingTime: [{ recordType: "ltft", status: "active" }],
    });

    expect(createArcpReadinessDashboard(passport)).toEqual({
      portfolioId: "portfolio_1",
      generatedAt: "2026-06-29T10:00:00.000Z",
      status: "ready",
      mandatoryComplete: 1,
      mandatoryTotal: 1,
      examResultCount: 1,
      certificateCount: 1,
      trainingTimeRecordCount: 1,
      blockers: [],
      warnings: [],
    });
  });
});
