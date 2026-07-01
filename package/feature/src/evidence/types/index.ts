export const evidenceFeatureName = "evidence" as const;

export type EvidenceFeatureName = typeof evidenceFeatureName;

export type Portfolio = {
  id: string;
  tenantId: string;
  portfolioTypeId?: string;
  portfolioTypeVersionId?: string;
  ownerUserId: string;
  programmeId: string;
  programmeVersionId?: string;
  cohortId?: string;
  title: string;
  trainingStartDate?: string;
  expectedCompletionDate?: string;
  actualCompletionDate?: string;
  status: "active" | "paused" | "completed" | "read_only" | "archived" | "transferred";
  visibility: "private" | "supervised" | "review_window" | "organisation_visible";
  currentTrainingLevel?: string;
  currentCurriculumVersionId?: string;
};

export type PortfolioType = {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  ownerRoleKey: string;
  defaultCurriculumFrameworkId?: string;
  defaultFormPackId?: string;
  ownerOrganisationId?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type PortfolioTypeVersion = {
  id: string;
  portfolioTypeId: string;
  versionLabel: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  defaultLayout: Record<string, unknown>;
  defaultFolderRules: Record<string, unknown>;
  defaultActivityTemplates: Record<string, unknown>;
  defaultPermissions: Record<string, unknown>;
  schema: Record<string, unknown>;
  publicationStatus: "draft" | "published" | "retired";
  publishedAt?: string;
  publishedByUserId?: string;
  metadata: Record<string, unknown>;
};

export type ActivityTemplate = {
  id: string;
  tenantId: string;
  portfolioTypeId?: string;
  name: string;
  activityType: string;
  description?: string;
  iconKey?: string;
  ownerOrganisationId?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type ActivityTemplateVersion = {
  id: string;
  activityTemplateId: string;
  versionLabel: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  schema: Record<string, unknown>;
  publicationStatus: "draft" | "published" | "retired";
  publishedAt?: string;
  publishedByUserId?: string;
  metadata: Record<string, unknown>;
};

export type ActivityTemplateVisibilityRule = {
  id: string;
  activityTemplateVersionId: string;
  roleKey: string;
  canCreate: boolean;
  canView: boolean;
  canEditBeforeSubmit: boolean;
  canComment: boolean;
  canMapToCurriculum: boolean;
  constraints: Record<string, unknown>;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type PortfolioSettings = {
  id: string;
  portfolioId: string;
  allowSupervisorComments: boolean;
  allowTraineePrivateReflections: boolean;
  allowExternalAssessors: boolean;
  requireAiRedactionBeforeSubmit: boolean;
  requireSupervisorAttestationForCaseImport: boolean;
  settings: Record<string, unknown>;
  metadata: Record<string, unknown>;
};

export type TrainingStage = {
  id: string;
  portfolioId: string;
  curriculumVersionId?: string;
  code: string;
  title: string;
  startsOn?: string;
  endsOn?: string;
  ltftPercent: number;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type PortfolioFolder = {
  id: string;
  portfolioId: string;
  trainingStageId?: string;
  parentFolderId?: string;
  folderType: "training_level" | "review_period" | "placement" | "appraisal_year" | "custom";
  name: string;
  description?: string;
  startsOn?: string;
  endsOn?: string;
  sortOrder: number;
  includedInReviewsByDefault: boolean;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type ReviewPeriod = {
  id: string;
  portfolioId: string;
  trainingStageId?: string;
  folderId?: string;
  name: string;
  reviewType: "interim" | "annual" | "placement" | "final" | "custom";
  startsOn?: string;
  endsOn?: string;
  lockStatus: "open" | "locked_by_supervisor" | "locked_by_arcp" | "archived";
  lockedAt?: string;
  lockedByUserId?: string;
  metadata: Record<string, unknown>;
};

export type CareerEntry = {
  id: string;
  portfolioId: string;
  entryType:
    | "training_post"
    | "non_training_post"
    | "absence"
    | "out_of_programme"
    | "research"
    | "maternity"
    | "sickness";
  title: string;
  organisationId?: string;
  departmentId?: string;
  startsOn?: string;
  endsOn?: string;
  ltftPercent: number;
  description?: string;
  verifiedByUserId?: string;
  verifiedAt?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type ActivityRedactionStatus =
  | "not_checked"
  | "pending"
  | "passed"
  | "warning"
  | "blocked"
  | "human_approved";

export type Activity = {
  id: string;
  tenantId: string;
  portfolioId: string;
  activityTemplateVersionId?: string;
  folderId?: string;
  trainingStageId?: string;
  reviewPeriodId?: string;
  placementId?: string;
  creatorUserId: string;
  ownerUserId: string;
  activityType: string;
  title: string;
  occurredOn?: string;
  summary?: string;
  body: Record<string, unknown>;
  visibility: "private" | "supervisor_visible" | "reviewer_visible" | "organisation_visible";
  submissionStatus: "draft" | "submitted" | "verified" | "locked" | "archived";
  redactionStatus: ActivityRedactionStatus;
  sourceType?: string;
  sourceSystem?: string;
  sourceReference?: string;
  tagIds: string[];
  fileIds: string[];
  curriculumNodeIds: string[];
};

export type ActivityRevision = {
  id: string;
  activityId: string;
  revisionNumber: number;
  changedByUserId: string;
  changeType: "create" | "edit" | "submit" | "lock" | "redact" | "admin_correction";
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  changeReason?: string;
  createdAt: string;
  metadata: Record<string, unknown>;
};

export type ActivityCurriculumMapping = {
  id: string;
  activityId: string;
  curriculumNodeId: string;
  portfolioId: string;
  curriculumVersionId: string;
  mappingSource: "trainee" | "supervisor" | "assessor" | "rule" | "ai_suggestion" | "migration";
  confidence?: number;
  mappedByUserId?: string;
  verifiedByUserId?: string;
  verifiedAt?: string;
  status: "suggested" | "accepted" | "rejected" | "verified" | "retired";
  notes?: string;
  metadata: Record<string, unknown>;
};

export type CaseLogContext = {
  caseDate?: string;
  caseDatePrecision?: "day" | "month" | "quarter" | "year" | "unknown";
  specialty?: string;
  setting?: string;
  patientAgeBand?: string;
  patientGenderCode?: string;
  clinicalTheme?: string;
  diagnosisCategory?: string;
  procedureCategory?: string;
  complexityLevel?: string;
  traineeRole?: "observer" | "assistant" | "primary" | "supervised_primary";
  reflectionSummary?: string;
  deidentifiedConfirmed?: boolean;
};

export type CaseLogSafetyCheck = {
  id: string;
  caseLogActivityId: string;
  checkType: "ai_phi_scan" | "human_review" | "supervisor_attestation";
  result: "passed" | "warning" | "failed" | "approved";
  findings: Record<string, unknown>;
  checkedByUserId?: string;
  checkedAt: string;
};

export type ActivityComment = {
  id: string;
  activityId: string;
  authorUserId: string;
  commentText: string;
  visibility: "private" | "supervisor_visible" | "reviewer_visible" | "organisation_visible";
  submittedAt: string;
  parentCommentId?: string;
};

export type ActivityFlag = {
  id: string;
  activityId: string;
  flagType: string;
  severity: "info" | "warning" | "critical";
  raisedByUserId?: string;
  sourceType: "user" | "ai" | "rule" | "auditor";
  status: "active" | "resolved" | "dismissed";
  resolvedByUserId?: string;
  resolvedAt?: string;
  createdAt: string;
};

export type ActivityLink = {
  id: string;
  sourceActivityId: string;
  targetActivityId: string;
  linkType:
    | "follow_up"
    | "supports"
    | "references"
    | "correction"
    | "replaces"
    | "generated_from";
  createdByUserId?: string;
  createdAt: string;
};

export type ActivityTag = {
  id: string;
  tenantId: string;
  name: string;
  tagType: "personal" | "programme_required" | "deanery_required" | "system" | "ai_suggested";
  colourKey?: string;
  createdByUserId?: string;
  status: "active" | "inactive" | "archived";
};

export type ActivityTagAssignment = {
  id: string;
  activityId: string;
  tagId: string;
  taggedByUserId?: string;
  sourceType: "user" | "rule" | "ai" | "import";
  createdAt: string;
};

export type ActivityAttachment = {
  id: string;
  activityId: string;
  fileId: string;
  attachmentType:
    | "upload"
    | "generated_pdf"
    | "imported_document"
    | "image"
    | "certificate";
  caption?: string;
  redactionStatus: ActivityRedactionStatus;
  virusScanStatus: "pending" | "clean" | "infected" | "failed";
  uploadedByUserId: string;
  file: FileMetadata;
  createdAt: string;
};

export type FileStorageProvider = "runtime" | "s3" | "gcs" | "azure_blob";

export type FileMetadata = {
  id: string;
  tenantId: string;
  storageProvider?: FileStorageProvider;
  storageBucket?: string;
  storageKey?: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  sha256Hash: string;
};

export type PdpItem = {
  id: string;
  portfolioId: string;
  placementId?: string;
  reviewPeriodId?: string;
  title: string;
  learningNeed?: string;
  objective: string;
  actionPlan?: string;
  successCriteria?: string;
  targetDate?: string;
  priority: "low" | "normal" | "high";
  status: "planned" | "in_progress" | "achieved" | "deferred" | "cancelled";
  createdByUserId?: string;
  reviewedByUserId?: string;
  achievedAt?: string;
  curriculumNodeIds: string[];
  evidenceActivityIds: string[];
  sourceType?: string;
  sourceId?: string;
};

export type PdpCurriculumMapping = {
  id: string;
  pdpItemId: string;
  curriculumNodeId: string;
  mappedByUserId?: string;
  status: "suggested" | "accepted" | "rejected" | "verified" | "retired";
  metadata: Record<string, unknown>;
};

export type PdpEvidenceLink = {
  id: string;
  pdpItemId: string;
  activityId: string;
  linkReason?: string;
  linkedByUserId?: string;
};

export type PdpReview = {
  id: string;
  pdpItemId: string;
  reviewerUserId: string;
  reviewDate: string;
  comment: string;
  outcome: "continue" | "achieved" | "revise" | "defer";
  createdAt: string;
};

export type PdpAction = {
  id: string;
  pdpItemId: string;
  title: string;
  description?: string;
  dueDate?: string;
  assignedToUserId?: string;
  status: "open" | "done" | "cancelled";
  sourceType?: string;
  sourceId?: string;
};

export type PdpReviewSummary = {
  generatedAt: string;
  items: {
    id: string;
    title: string;
    status: PdpItem["status"];
    evidenceCount: number;
    openActionCount: number;
    reviewCount: number;
    latestReviewComment?: string;
  }[];
};

export type CoverageSnapshot = {
  portfolioId: string;
  curriculumVersionId: string;
  mappedSubmittedActivities: number;
  curriculumNodeCounts: Record<string, number>;
};

export type CoverageSnapshotRecord = {
  id: string;
  portfolioId: string;
  curriculumVersionId: string;
  reviewPeriodId?: string;
  generatedAt: string;
  coverage: CoverageSnapshot;
  generatedBy: "rule_engine" | "admin" | "ai";
  metadata: Record<string, unknown>;
};
