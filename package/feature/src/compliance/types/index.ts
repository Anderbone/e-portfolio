export const complianceFeatureName = "compliance" as const;

export type ImportedRow = {
  rowNumber: number;
  sourceIdentifier: string;
  raw: Record<string, string>;
  mapped: Record<string, string>;
  sourceSystem: string;
  sourceReference: string;
};

export type ImportMappingTemplate = {
  id: string;
  tenantId: string;
  name: string;
  importType: string;
  columnMapping: Record<string, string>;
  validationRules: Record<string, unknown>;
  status: "active" | "inactive" | "archived";
};

export type ImportBatch = {
  id: string;
  tenantId: string;
  importType: string;
  sourceSystem: string;
  uploadedFileId?: string;
  mappingTemplateId?: string;
  startedByUserId: string;
  status:
    | "uploaded"
    | "validating"
    | "ready"
    | "importing"
    | "completed"
    | "failed"
    | "rolled_back";
  startedAt: string;
  completedAt?: string;
};

export type ImportRow = {
  id: string;
  importBatchId: string;
  rowNumber: number;
  sourceIdentifier: string;
  raw: Record<string, unknown>;
  mapped: Record<string, unknown>;
  validationStatus: "pending" | "valid" | "invalid";
  importStatus: "pending" | "imported" | "failed" | "skipped" | "rolled_back";
  errorMessage?: string;
  targetResourceType?: string;
  targetResourceId?: string;
};

export type DataRetentionPolicy = {
  id: string;
  tenantId: string;
  resourceType: string;
  retentionPeriodMonths: number;
  archiveAfterMonths?: number;
  deleteAfterMonths?: number;
  legalBasis: string;
  status: "active" | "inactive" | "archived";
};

export type ArchiveJob = {
  id: string;
  tenantId: string;
  resourceType: string;
  resourceId: string;
  policyId?: string;
  status: "queued" | "running" | "completed" | "failed";
  startedAt?: string;
  completedAt?: string;
};

export type ImportAdminState = {
  portfolioStatus: string;
  templates: ImportMappingTemplate[];
  batches: ImportBatch[];
  rows: ImportRow[];
  errorRows: ImportRow[];
  retentionPolicies: DataRetentionPolicy[];
};

export type ExamType = {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  description?: string;
  status: "active" | "inactive" | "archived";
};

export type ExamDiet = {
  id: string;
  examTypeId: string;
  dietLabel: string;
  opensOn?: string;
  closesOn?: string;
  examDate?: string;
  resultsReleaseDate?: string;
  status: "active" | "inactive" | "archived";
};

export type ExamResultRecord = {
  id: string;
  portfolioId: string;
  examTypeId: string;
  examDietId?: string;
  examName: string;
  resultStatus: "pass" | "fail" | "pending" | "exempt";
  score?: string;
  resultDate?: string;
  importedByUserId: string;
  sourceReference: string;
  visibleToTrainee: boolean;
};

export type ExamAdminState = {
  examTypes: ExamType[];
  examDiets: ExamDiet[];
  examResults: ExamResultRecord[];
};

export type MandatoryEvidenceItem = {
  id: string;
  tenantId: string;
  programmeVersionId?: string;
  requirementRuleId?: string;
  name: string;
  description?: string;
  renewalIntervalMonths?: number;
  acceptedActivityTypes: string[];
  status: "active" | "inactive" | "archived";
};

export type CertificationRecord = {
  id: string;
  portfolioId: string;
  mandatoryEvidenceItemId?: string;
  activityId?: string;
  certificateName: string;
  provider?: string;
  issuedOn?: string;
  expiresOn?: string;
  verificationStatus: "pending" | "verified" | "rejected" | "expired";
  verifiedByUserId?: string;
};

export type MandatoryEvidenceAdminState = {
  mandatoryEvidenceItems: MandatoryEvidenceItem[];
  certificationRecords: CertificationRecord[];
};

export type TrainingTimeRecord = {
  id: string;
  portfolioId: string;
  recordType:
    "absence" | "ltft" | "out_of_programme" | "extension" | "accelerated";
  startsOn: string;
  endsOn?: string;
  percentage: number;
  reason?: string;
  approvedByUserId?: string;
  status: "active" | "inactive" | "archived";
};

export type TrainingTimeState = {
  records: TrainingTimeRecord[];
};

export type ExportJobRequest = {
  tenantId: string;
  requestedByUserId: string;
  exportType:
    | "portfolio_pdf"
    | "portfolio_zip"
    | "arcp_pack"
    | "csv_report"
    | "audit_log";
  resourceType: "portfolio" | "arcp_event" | "audit_log";
  resourceId: string;
  filters?: Record<string, unknown>;
};

export type ExportFileArtifact = {
  id: string;
  tenantId: string;
  storageProvider: string;
  storageBucket?: string;
  storageKey: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  sha256Hash: string;
  virusScanStatus: "pending" | "passed" | "failed" | "not_required";
  createdByUserId: string;
};

export type ExportJob = ExportJobRequest & {
  id: string;
  status: "queued" | "completed" | "failed";
  fileId?: string;
  file?: ExportFileArtifact;
  requestedAt: string;
  completedAt?: string;
};

export type ExportAuditEvent = {
  actorUserId: string;
  action: "export";
  resourceType: string;
  resourceId: string;
};

export type ComplianceEvidenceActivity = {
  id?: string;
  title?: string;
  activityType: string;
  submissionStatus: "draft" | "submitted" | "verified" | "locked" | "archived";
  redactionStatus?:
    | "not_checked"
    | "pending"
    | "passed"
    | "warning"
    | "blocked"
    | "human_approved";
};

export type MandatoryEvidenceConfig = {
  key: string;
  label: string;
  acceptedActivityTypes: string[];
};

export type CompliancePassportItem = MandatoryEvidenceConfig & {
  status: "complete" | "missing";
  evidenceCount: number;
};

export type ComplianceCertificate = {
  name: string;
  status: string;
  expiresAt?: string;
  mandatoryEvidenceItemId?: string;
};

export type ComplianceExamResult = {
  examName: string;
  resultStatus: string;
  dietDate?: string;
};

export type ComplianceTrainingTime = {
  recordType: string;
  status: string;
  startsOn?: string;
  endsOn?: string;
  percentage?: number;
};

export type CompliancePassport = {
  portfolioId: string;
  generatedAt: string;
  readinessStatus: "ready" | "gaps";
  redactionReady: boolean;
  redactionBlockers: string[];
  mandatoryItems: CompliancePassportItem[];
  certificates: ComplianceCertificate[];
  examResults: ComplianceExamResult[];
  trainingTime: ComplianceTrainingTime[];
};

export type ArcpReadinessDashboard = {
  portfolioId: string;
  generatedAt: string;
  status: "ready" | "warnings" | "blocking";
  mandatoryComplete: number;
  mandatoryTotal: number;
  examResultCount: number;
  certificateCount: number;
  trainingTimeRecordCount: number;
  blockers: string[];
  warnings: string[];
};
