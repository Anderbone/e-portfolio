import { createHash, randomUUID } from "node:crypto";
import {
  canAccessResource,
  type AccessGrant,
  type RolePermission,
  type ScopedRoleBinding,
} from "../../shared/permissions/index.js";
import {
  complianceFeatureName,
  type ArcpReadinessDashboard,
  type ArchiveJob,
  type ComplianceCertificate,
  type ComplianceEvidenceActivity,
  type ComplianceExamResult,
  type CompliancePassport,
  type ComplianceTrainingTime,
  type DataRetentionPolicy,
  type ExamDiet,
  type ExamResultRecord,
  type ExamType,
  type ExportAuditEvent,
  type ExportFileArtifact,
  type ExportJob,
  type ExportJobRequest,
  type ImportBatch,
  type ImportMappingTemplate,
  type ImportRow,
  type ImportedRow,
  type CertificationRecord,
  type MandatoryEvidenceItem,
  type MandatoryEvidenceConfig,
  type TrainingTimeRecord,
} from "../types/index.js";

export function createComplianceService() {
  return {
    feature: complianceFeatureName,
    parseCsvImportRows,
    createUploadedLegacyImportBatch,
    startImportValidation,
    completeImportValidation,
    startImportBatch,
    completeImportBatch,
    createImportMappingTemplate,
    createLegacyImportBatch,
    createFailedLegacyImportBatch,
    rollbackImportBatch,
    createDemoExamResult,
    createDemoMandatoryEvidence,
    createUploadedCertificateEvidence,
    createDemoTrainingTimeRecord,
    createDemoArchiveJob,
    createDemoRetentionPolicy,
    createPortfolioRetentionPolicy,
    completeArchiveJob,
    failArchiveJob,
    retryArchiveJob,
    createArcpReadinessDashboard,
    requestExport,
    createExportFileArtifact,
    completeExportJob,
    failExportJob,
    retryExportJob,
    createCompliancePassport,
  };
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

export function createCompliancePassport(input: {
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

export function createArcpReadinessDashboard(
  passport: CompliancePassport,
): ArcpReadinessDashboard {
  const blockers = passport.mandatoryItems
    .filter((item) => item.status !== "complete")
    .map((item) => `${item.label} is missing`);
  blockers.push(...passport.redactionBlockers);
  const warnings = [
    ...(passport.examResults.length === 0 ? ["No exam results recorded"] : []),
    ...(passport.certificates.length === 0 ? ["No certificates recorded"] : []),
    ...(passport.trainingTime.length === 0
      ? ["No training time adjustments recorded"]
      : []),
  ];

  return {
    portfolioId: passport.portfolioId,
    generatedAt: passport.generatedAt,
    status:
      blockers.length > 0
        ? "blocking"
        : warnings.length > 0
          ? "warnings"
          : "ready",
    mandatoryComplete: passport.mandatoryItems.filter(
      (item) => item.status === "complete",
    ).length,
    mandatoryTotal: passport.mandatoryItems.length,
    examResultCount: passport.examResults.length,
    certificateCount: passport.certificates.length,
    trainingTimeRecordCount: passport.trainingTime.length,
    blockers,
    warnings,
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

export function parseCsvImportRows(input: {
  csv: string;
  sourceSystem: string;
  sourceReferenceColumn: string;
  columnMapping: Record<string, string>;
}): ImportedRow[] {
  const [headerLine, ...lines] = input.csv.trim().split(/\r?\n/);
  const headers = headerLine.split(",");

  return lines.map((line, index) => {
    const values = line.split(",");
    const raw = Object.fromEntries(
      headers.map((header, valueIndex) => [header, values[valueIndex] ?? ""]),
    );
    const mapped = Object.fromEntries(
      Object.entries(input.columnMapping).map(([source, target]) => [
        target,
        raw[source] ?? "",
      ]),
    );

    return {
      rowNumber: index + 2,
      sourceIdentifier: raw[input.sourceReferenceColumn] ?? `${index + 2}`,
      raw,
      mapped,
      sourceSystem: input.sourceSystem,
      sourceReference:
        raw[input.sourceReferenceColumn] ??
        `${input.sourceSystem}:${index + 2}`,
    };
  });
}

export function createLegacyImportBatch(input: {
  tenantId: string;
  startedByUserId: string;
  csv: string;
  sourceSystem: string;
  uploadedFileId?: string;
  mappingTemplateId?: string;
  sourceReferenceColumn: string;
  columnMapping: Record<string, string>;
}): { batch: ImportBatch; rows: ImportRow[] } {
  const importedRows = parseCsvImportRows(input);
  const now = new Date().toISOString();
  const batch: ImportBatch = {
    id: randomUUID(),
    tenantId: input.tenantId,
    importType: "activities",
    sourceSystem: input.sourceSystem,
    uploadedFileId: input.uploadedFileId,
    mappingTemplateId:
      input.mappingTemplateId ?? "10000000-0000-0000-0000-000000000395",
    startedByUserId: input.startedByUserId,
    status: "completed",
    startedAt: now,
    completedAt: now,
  };

  return {
    batch,
    rows: importedRows.map((row) => ({
      id: randomUUID(),
      importBatchId: batch.id,
      rowNumber: row.rowNumber,
      sourceIdentifier: row.sourceIdentifier,
      raw: row.raw,
      mapped: row.mapped,
      validationStatus: "valid",
      importStatus: "imported",
      targetResourceType: "activity",
    })),
  };
}

export function createUploadedLegacyImportBatch(input: {
  tenantId: string;
  startedByUserId: string;
  csv: string;
  sourceSystem: string;
  uploadedFileId?: string;
  mappingTemplateId?: string;
  sourceReferenceColumn: string;
  columnMapping: Record<string, string>;
}): { batch: ImportBatch; rows: ImportRow[] } {
  const importedRows = parseCsvImportRows(input);
  const batch: ImportBatch = {
    id: randomUUID(),
    tenantId: input.tenantId,
    importType: "activities",
    sourceSystem: input.sourceSystem,
    uploadedFileId: input.uploadedFileId,
    mappingTemplateId:
      input.mappingTemplateId ?? "10000000-0000-0000-0000-000000000395",
    startedByUserId: input.startedByUserId,
    status: "uploaded",
    startedAt: new Date().toISOString(),
  };

  return {
    batch,
    rows: importedRows.map((row) => ({
      id: randomUUID(),
      importBatchId: batch.id,
      rowNumber: row.rowNumber,
      sourceIdentifier: row.sourceIdentifier,
      raw: row.raw,
      mapped: row.mapped,
      validationStatus: "pending",
      importStatus: "pending",
    })),
  };
}

export function createImportMappingTemplate(input: {
  id?: string;
  tenantId: string;
  name: string;
  importType: string;
  columnMapping: Record<string, string>;
  validationRules?: Record<string, unknown>;
  status?: ImportMappingTemplate["status"];
}): ImportMappingTemplate {
  const name = input.name.trim();
  const importType = input.importType.trim();
  const columnMapping = normalizeColumnMapping(input.columnMapping);
  const validationRules = normalizeImportValidationRules(
    input.validationRules ?? {},
  );

  if (!name) throw new Error("Import mapping template name is required.");
  if (!importType) throw new Error("Import mapping template type is required.");
  if (Object.keys(columnMapping).length === 0) {
    throw new Error("Import mapping template column mapping is required.");
  }
  const requiredFields = validationRules.require;
  if (
    Array.isArray(requiredFields) &&
    requiredFields.some((field) => !Object.keys(columnMapping).includes(field))
  ) {
    throw new Error("Import validation rules must reference mapped columns.");
  }

  return {
    id: input.id ?? randomUUID(),
    tenantId: input.tenantId,
    name,
    importType,
    columnMapping,
    validationRules,
    status: input.status ?? "active",
  };
}

function normalizeColumnMapping(mapping: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(mapping)
      .map(([source, target]) => [source.trim(), target.trim()] as const)
      .filter(([source, target]) => source.length > 0 && target.length > 0),
  );
}

function normalizeImportValidationRules(rules: Record<string, unknown>) {
  const normalized = { ...rules };
  if (Array.isArray(normalized.require)) {
    normalized.require = normalized.require
      .filter((field): field is string => typeof field === "string")
      .map((field) => field.trim())
      .filter((field) => field.length > 0);
  }
  return normalized;
}

export function startImportValidation(input: {
  batch: ImportBatch;
  rows: readonly ImportRow[];
}): { batch: ImportBatch; rows: ImportRow[] } {
  if (input.batch.status !== "uploaded") {
    throw new Error("Only uploaded import batches can start validation.");
  }

  return {
    batch: {
      ...input.batch,
      status: "validating",
      completedAt: undefined,
    },
    rows: input.rows.map((row) => ({
      ...row,
      validationStatus: "pending",
      importStatus: "pending",
      errorMessage: undefined,
      targetResourceType: undefined,
      targetResourceId: undefined,
    })),
  };
}

export function completeImportValidation(input: {
  batch: ImportBatch;
  rows: readonly ImportRow[];
  requiredMappedFields: readonly string[];
  validatedAt?: Date;
}): { batch: ImportBatch; rows: ImportRow[] } {
  if (input.batch.status !== "validating") {
    throw new Error("Only validating import batches can complete validation.");
  }

  const rows = input.rows.map((row) => {
    const missingFields = input.requiredMappedFields.filter(
      (field) => !hasImportValue(row.mapped[field]),
    );
    if (missingFields.length === 0) {
      return {
        ...row,
        validationStatus: "valid" as const,
        importStatus: "pending" as const,
        errorMessage: undefined,
      };
    }

    return {
      ...row,
      validationStatus: "invalid" as const,
      importStatus: "failed" as const,
      errorMessage: `Missing required ${missingFields.join(", ")} for imported activity.`,
      targetResourceType: undefined,
      targetResourceId: undefined,
    };
  });
  const hasInvalidRows = rows.some((row) => row.validationStatus === "invalid");

  return {
    batch: {
      ...input.batch,
      status: hasInvalidRows ? "failed" : "ready",
      completedAt: hasInvalidRows
        ? (input.validatedAt ?? new Date()).toISOString()
        : undefined,
    },
    rows,
  };
}

export function startImportBatch(input: {
  batch: ImportBatch;
  rows: readonly ImportRow[];
}): { batch: ImportBatch; rows: ImportRow[] } {
  if (input.batch.status !== "ready") {
    throw new Error("Only ready import batches can start import.");
  }

  if (input.rows.some((row) => row.validationStatus !== "valid")) {
    throw new Error("Only valid import rows can be imported.");
  }

  return {
    batch: {
      ...input.batch,
      status: "importing",
      completedAt: undefined,
    },
    rows: input.rows.map((row) => ({
      ...row,
      importStatus: "pending",
      errorMessage: undefined,
    })),
  };
}

export function completeImportBatch(input: {
  batch: ImportBatch;
  rows: readonly ImportRow[];
  targetResourceType?: string;
  completedAt?: Date;
}): { batch: ImportBatch; rows: ImportRow[] } {
  if (input.batch.status !== "importing") {
    throw new Error("Only importing import batches can be completed.");
  }

  if (input.rows.some((row) => row.validationStatus !== "valid")) {
    throw new Error("Only valid import rows can be imported.");
  }

  return {
    batch: {
      ...input.batch,
      status: "completed",
      completedAt: (input.completedAt ?? new Date()).toISOString(),
    },
    rows: input.rows.map((row) => ({
      ...row,
      importStatus: "imported" as const,
      targetResourceType: input.targetResourceType ?? "activity",
    })),
  };
}

export function createFailedLegacyImportBatch(input: {
  tenantId: string;
  startedByUserId: string;
  csv: string;
  sourceSystem: string;
  uploadedFileId?: string;
  mappingTemplateId?: string;
  sourceReferenceColumn: string;
  columnMapping: Record<string, string>;
}): { batch: ImportBatch; rows: ImportRow[] } {
  const importedRows = parseCsvImportRows(input);
  const now = new Date().toISOString();
  const batch: ImportBatch = {
    id: randomUUID(),
    tenantId: input.tenantId,
    importType: "activities",
    sourceSystem: input.sourceSystem,
    uploadedFileId: input.uploadedFileId,
    mappingTemplateId:
      input.mappingTemplateId ?? "10000000-0000-0000-0000-000000000395",
    startedByUserId: input.startedByUserId,
    status: "failed",
    startedAt: now,
    completedAt: now,
  };

  return {
    batch,
    rows: importedRows.map((row) => ({
      id: randomUUID(),
      importBatchId: batch.id,
      rowNumber: row.rowNumber,
      sourceIdentifier: row.sourceIdentifier,
      raw: row.raw,
      mapped: row.mapped,
      validationStatus: "invalid",
      importStatus: "failed",
      errorMessage: "Missing required title for imported activity.",
      targetResourceType: "activity",
    })),
  };
}

function hasImportValue(value: unknown) {
  return typeof value === "string" ? value.trim().length > 0 : value != null;
}

export function rollbackImportBatch(input: {
  batch: ImportBatch;
  rows: readonly ImportRow[];
  rolledBackAt?: Date;
}): { batch: ImportBatch; rows: ImportRow[] } {
  if (input.batch.status !== "completed") {
    throw new Error("Only completed import batches can be rolled back.");
  }

  return {
    batch: {
      ...input.batch,
      status: "rolled_back",
      completedAt: (input.rolledBackAt ?? new Date()).toISOString(),
    },
    rows: input.rows.map((row) =>
      row.importStatus === "imported"
        ? {
            ...row,
            importStatus: "rolled_back" as const,
            targetResourceId: undefined,
          }
        : row,
    ),
  };
}

export function createDemoRetentionPolicy(input: {
  id?: string;
  tenantId: string;
}): DataRetentionPolicy {
  return {
    id: input.id ?? randomUUID(),
    tenantId: input.tenantId,
    resourceType: "activity",
    retentionPeriodMonths: 84,
    archiveAfterMonths: 72,
    deleteAfterMonths: 96,
    legalBasis: "training_record_governance",
    status: "active",
  };
}

export function createPortfolioRetentionPolicy(input: {
  id?: string;
  tenantId: string;
}): DataRetentionPolicy {
  return {
    id: input.id ?? randomUUID(),
    tenantId: input.tenantId,
    resourceType: "portfolio",
    retentionPeriodMonths: 120,
    archiveAfterMonths: 96,
    deleteAfterMonths: 144,
    legalBasis: "training_record",
    status: "active",
  };
}

export function createDemoExamResult(input: {
  tenantId: string;
  portfolioId: string;
  importedByUserId: string;
}): { examType: ExamType; examDiet: ExamDiet; examResult: ExamResultRecord } {
  const examType: ExamType = {
    id: "10000000-0000-0000-0000-000000000091",
    tenantId: input.tenantId,
    code: "AKT",
    name: "Applied Knowledge Test",
    description: "RCGP applied knowledge exam result.",
    status: "active",
  };
  const examDiet: ExamDiet = {
    id: "10000000-0000-0000-0000-000000000092",
    examTypeId: examType.id,
    dietLabel: "Spring 2026",
    opensOn: "2026-01-15",
    closesOn: "2026-03-15",
    examDate: "2026-04-15",
    resultsReleaseDate: "2026-05-01",
    status: "active",
  };

  return {
    examType,
    examDiet,
    examResult: {
      id: randomUUID(),
      portfolioId: input.portfolioId,
      examTypeId: examType.id,
      examDietId: examDiet.id,
      examName: examType.name,
      resultStatus: "pass",
      score: "82%",
      resultDate: "2026-05-01",
      importedByUserId: input.importedByUserId,
      sourceReference: "exam-board:AKT:2026-spring",
      visibleToTrainee: true,
    },
  };
}

export function createDemoMandatoryEvidence(input: {
  tenantId: string;
  portfolioId: string;
  verifiedByUserId: string;
  programmeVersionId?: string;
  requirementRuleId?: string;
  activityId?: string;
}): {
  mandatoryEvidenceItem: MandatoryEvidenceItem;
  certificationRecord: CertificationRecord;
} {
  const mandatoryEvidenceItem: MandatoryEvidenceItem = {
    id: "10000000-0000-0000-0000-000000000093",
    tenantId: input.tenantId,
    programmeVersionId: input.programmeVersionId,
    requirementRuleId: input.requirementRuleId,
    name: "Basic Life Support",
    description: "Annual BLS certificate",
    renewalIntervalMonths: 12,
    acceptedActivityTypes: ["certificate"],
    status: "active",
  };

  return {
    mandatoryEvidenceItem,
    certificationRecord: {
      id: randomUUID(),
      portfolioId: input.portfolioId,
      mandatoryEvidenceItemId: mandatoryEvidenceItem.id,
      activityId: input.activityId,
      certificateName: "Basic Life Support",
      provider: "NHS Resuscitation Council",
      issuedOn: "2026-01-15",
      expiresOn: "2027-01-15",
      verificationStatus: "verified",
      verifiedByUserId: input.verifiedByUserId,
    },
  };
}

export function createUploadedCertificateEvidence(input: {
  tenantId: string;
  portfolioId: string;
  certificateName?: string;
  provider?: string;
  issuedOn?: string;
  expiresOn?: string;
  verificationStatus?: CertificationRecord["verificationStatus"];
  verifiedByUserId?: string;
  programmeVersionId?: string;
  requirementRuleId?: string;
  activityId?: string;
}): {
  mandatoryEvidenceItem: MandatoryEvidenceItem;
  certificationRecord: CertificationRecord;
} {
  const certificateName = input.certificateName?.trim() || "Basic Life Support";
  const mandatoryEvidenceItem: MandatoryEvidenceItem = {
    id: "10000000-0000-0000-0000-000000000093",
    tenantId: input.tenantId,
    programmeVersionId: input.programmeVersionId,
    requirementRuleId: input.requirementRuleId,
    name: certificateName,
    description: "Uploaded certificate evidence",
    renewalIntervalMonths: 12,
    acceptedActivityTypes: ["certificate"],
    status: "active",
  };

  return {
    mandatoryEvidenceItem,
    certificationRecord: {
      id: randomUUID(),
      portfolioId: input.portfolioId,
      mandatoryEvidenceItemId: mandatoryEvidenceItem.id,
      activityId: input.activityId,
      certificateName,
      provider: input.provider?.trim() || undefined,
      issuedOn: input.issuedOn,
      expiresOn: input.expiresOn,
      verificationStatus: input.verificationStatus ?? "pending",
      verifiedByUserId: input.verifiedByUserId,
    },
  };
}

export function createDemoTrainingTimeRecord(input: {
  portfolioId: string;
  approvedByUserId: string;
}): TrainingTimeRecord {
  return {
    id: randomUUID(),
    portfolioId: input.portfolioId,
    recordType: "ltft",
    startsOn: "2026-02-01",
    endsOn: "2026-07-31",
    percentage: 80,
    reason: "Approved LTFT training pattern",
    approvedByUserId: input.approvedByUserId,
    status: "active",
  };
}

export function createDemoArchiveJob(input: {
  tenantId: string;
  resourceType: string;
  resourceId: string;
  policyId?: string;
}): ArchiveJob {
  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    resourceType: input.resourceType,
    resourceId: input.resourceId,
    policyId: input.policyId,
    status: "queued",
    startedAt: now,
  };
}

export function completeArchiveJob(job: ArchiveJob, completedAt = new Date()) {
  if (job.status !== "queued" && job.status !== "running") {
    throw new Error("Only queued or running archive jobs can be completed.");
  }

  return {
    ...job,
    status: "completed" as const,
    completedAt: completedAt.toISOString(),
  };
}

export function failArchiveJob(job: ArchiveJob, failedAt = new Date()) {
  if (job.status !== "queued" && job.status !== "running") {
    throw new Error("Only queued or running archive jobs can fail.");
  }

  return {
    ...job,
    status: "failed" as const,
    completedAt: failedAt.toISOString(),
  };
}

export function retryArchiveJob(job: ArchiveJob, retriedAt = new Date()) {
  if (job.status !== "failed") {
    throw new Error("Only failed archive jobs can be retried.");
  }

  return {
    ...job,
    status: "queued" as const,
    startedAt: retriedAt.toISOString(),
    completedAt: undefined,
  };
}

export function requestExport(input: {
  request: ExportJobRequest;
  bindings: readonly ScopedRoleBinding[];
  grants: readonly AccessGrant[];
  rolePermissions?: readonly RolePermission[];
}): { job: ExportJob; auditEvent: ExportAuditEvent } {
  const permissionResourceType =
    input.request.resourceType === "audit_log"
      ? "tenant"
      : input.request.resourceType;
  const permissionResourceId =
    input.request.resourceType === "audit_log"
      ? input.request.tenantId
      : input.request.resourceId;
  const allowed = canAccessResource(
    {
      userId: input.request.requestedByUserId,
      permissionKey: `${input.request.resourceType}.export`,
      resourceType: permissionResourceType,
      resourceId: permissionResourceId,
    },
    input.bindings,
    input.grants,
    input.rolePermissions,
  );

  if (!allowed) {
    throw new Error("Export permission is required.");
  }

  return {
    job: {
      ...input.request,
      id: randomUUID(),
      status: "queued",
      requestedAt: new Date().toISOString(),
    },
    auditEvent: {
      actorUserId: input.request.requestedByUserId,
      action: "export",
      resourceType: input.request.resourceType,
      resourceId: input.request.resourceId,
    },
  };
}

export function completeExportJob(input: {
  job: ExportJob;
  fileId?: string;
  file?: ExportFileArtifact;
  completedAt?: Date;
}): ExportJob {
  const fileId = (input.file?.id ?? input.fileId ?? "").trim();
  if (!fileId) {
    throw new Error("Completed export jobs require a file id.");
  }
  if (input.job.status !== "queued") {
    throw new Error("Only queued export jobs can be completed.");
  }

  return {
    ...input.job,
    status: "completed",
    fileId,
    ...(input.file ? { file: input.file } : {}),
    completedAt: (input.completedAt ?? new Date()).toISOString(),
  };
}

export function failExportJob(job: ExportJob, failedAt = new Date()): ExportJob {
  if (job.status !== "queued") {
    throw new Error("Only queued export jobs can fail.");
  }

  return {
    ...job,
    status: "failed",
    completedAt: failedAt.toISOString(),
  };
}

export function retryExportJob(
  job: ExportJob,
  retriedAt = new Date(),
): ExportJob {
  if (job.status !== "failed") {
    throw new Error("Only failed export jobs can be retried.");
  }

  const {
    file: _file,
    fileId: _fileId,
    completedAt: _completedAt,
    ...retryableJob
  } = job;

  return {
    ...retryableJob,
    status: "queued",
    requestedAt: retriedAt.toISOString(),
  };
}

export function createExportFileArtifact(input: {
  tenantId: string;
  exportJobId: string;
  exportType: ExportJob["exportType"];
  createdByUserId: string;
  content?: string;
  originalFilename?: string;
  mimeType?: string;
  storageProvider?: string;
  storageBucket?: string;
  storageKey?: string;
}): ExportFileArtifact {
  const content =
    input.content ??
    JSON.stringify({
      exportJobId: input.exportJobId,
      exportType: input.exportType,
    });
  const originalFilename =
    input.originalFilename?.trim() ||
    `${input.exportType}-${input.exportJobId}.json`;
  const mimeType = input.mimeType?.trim() || "application/json";
  const storageProvider = input.storageProvider?.trim() || "runtime";
  const storageBucket = input.storageBucket?.trim();
  const storageKey =
    input.storageKey?.trim() ||
    `${storageProvider}/exports/${input.exportJobId}/${originalFilename}`;

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    storageProvider,
    ...(storageBucket ? { storageBucket } : {}),
    storageKey,
    originalFilename,
    mimeType,
    sizeBytes: Buffer.byteLength(content),
    sha256Hash: createHash("sha256").update(content).digest("hex"),
    virusScanStatus: "not_required",
    createdByUserId: input.createdByUserId,
  };
}
