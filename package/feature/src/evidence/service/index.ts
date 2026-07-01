import {
  evidenceFeatureName,
  type Activity,
  type ActivityAttachment,
  type ActivityComment,
  type ActivityCurriculumMapping,
  type ActivityFlag,
  type ActivityLink,
  type ActivityRevision,
  type ActivityTag,
  type ActivityTagAssignment,
  type ActivityTemplate,
  type ActivityTemplateVersion,
  type ActivityTemplateVisibilityRule,
  type CareerEntry,
  type CaseLogContext,
  type CaseLogSafetyCheck,
  type CoverageSnapshot,
  type CoverageSnapshotRecord,
  type FileMetadata,
  type FileStorageProvider,
  type PdpAction,
  type PdpCurriculumMapping,
  type PdpEvidenceLink,
  type PdpItem,
  type PdpReview,
  type PdpReviewSummary,
  type Portfolio,
  type PortfolioFolder,
  type PortfolioSettings,
  type PortfolioType,
  type PortfolioTypeVersion,
  type ReviewPeriod,
  type TrainingStage
} from "../types/index.js";

export function createEvidenceService() {
  return {
    feature: evidenceFeatureName,
    createPortfolioFromProgramme,
    createPortfolioType,
    createPortfolioTypeVersion,
    createActivityTemplate,
    createActivityTemplateVersion,
    createActivityTemplateVisibilityRule,
    createPortfolioSettings,
    updatePortfolioSettings,
    createTrainingStage,
    createPortfolioFolder,
    createReviewPeriod,
    createCareerEntry,
    normalizeCaseLogContext,
    createCaseLogSafetyCheck,
    createDraftActivity,
    submitActivity,
    createActivityComment,
    createActivityRevision,
    createActivityCurriculumMapping,
    createActivityFlag,
    createActivityLink,
    createActivityTag,
    assignActivityTag,
    createFollowUpActivity,
    createActivityAttachment,
    createAttachmentStorageKey,
    scanActivityAttachment,
    reviewActivityAttachmentRedaction,
    getActivityAttachmentDownloadDecision,
    createActivityAttachmentDownloadToken,
    verifyActivityAttachmentDownloadToken,
    attachFileMetadata,
    tagActivity,
    mapActivityToCurriculum,
    createPdpCurriculumMapping,
    createPdpEvidenceLink,
    createPdpItem,
    linkPdpItemToActivity,
    updatePdpItemStatus,
    createPdpReview,
    createPdpAction,
    completePdpAction,
    createPdpReviewSummary,
    createCoverageSnapshot,
    createCoverageSnapshotRecord,
    filterActivitiesForViewerRole
  };
}

export type ActivityViewerRole =
  | "portfolio_owner"
  | "trainee"
  | "clinical_supervisor"
  | "educational_supervisor"
  | "arcp_reviewer"
  | "programme_admin"
  | "tenant_admin"
  | "auditor";

const caseLogDatePrecisions = [
  "day",
  "month",
  "quarter",
  "year",
  "unknown"
] as const satisfies readonly NonNullable<
  CaseLogContext["caseDatePrecision"]
>[];
const caseLogTraineeRoles = [
  "observer",
  "assistant",
  "primary",
  "supervised_primary"
] as const satisfies readonly NonNullable<CaseLogContext["traineeRole"]>[];

export function normalizeCaseLogContext(
  input: Record<string, unknown> = {}
): CaseLogContext {
  const context: CaseLogContext = {};
  const assignString = <Key extends keyof CaseLogContext>(key: Key) => {
    const value = input[key];
    if (typeof value === "string" && value.trim()) {
      context[key] = value.trim() as CaseLogContext[Key];
    }
  };

  assignString("caseDate");
  assignString("specialty");
  assignString("setting");
  assignString("patientAgeBand");
  assignString("patientGenderCode");
  assignString("clinicalTheme");
  assignString("diagnosisCategory");
  assignString("procedureCategory");
  assignString("complexityLevel");
  assignString("reflectionSummary");

  const caseDatePrecision = input.caseDatePrecision;
  context.caseDatePrecision =
    typeof caseDatePrecision === "string" &&
    caseLogDatePrecisions.includes(
      caseDatePrecision as NonNullable<CaseLogContext["caseDatePrecision"]>
    )
      ? (caseDatePrecision as CaseLogContext["caseDatePrecision"])
      : "unknown";

  const traineeRole = input.traineeRole;
  if (
    typeof traineeRole === "string" &&
    caseLogTraineeRoles.includes(
      traineeRole as NonNullable<CaseLogContext["traineeRole"]>
    )
  ) {
    context.traineeRole = traineeRole as CaseLogContext["traineeRole"];
  }

  if (typeof input.deidentifiedConfirmed === "boolean") {
    context.deidentifiedConfirmed = input.deidentifiedConfirmed;
  }

  return context;
}

export function createCaseLogSafetyCheck(input: {
  caseLogActivityId: string;
  checkType: CaseLogSafetyCheck["checkType"];
  result: CaseLogSafetyCheck["result"];
  findings?: Record<string, unknown>;
  checkedByUserId?: string;
  checkedAt?: string;
}): CaseLogSafetyCheck {
  const caseLogActivityId = input.caseLogActivityId.trim();
  if (!caseLogActivityId) {
    throw new Error("Case log activity id is required.");
  }

  return {
    id: randomId(),
    caseLogActivityId,
    checkType: input.checkType,
    result: input.result,
    findings: input.findings ?? {},
    checkedByUserId: input.checkedByUserId,
    checkedAt: input.checkedAt ?? new Date().toISOString(),
  };
}

export function createPortfolioFromProgramme(input: {
  tenantId: string;
  portfolioTypeId?: string;
  portfolioTypeVersionId?: string;
  ownerUserId: string;
  programmeId: string;
  programmeVersionId?: string;
  cohortId?: string;
  currentCurriculumVersionId?: string;
  trainingStartDate?: string;
  expectedCompletionDate?: string;
  currentTrainingLevel?: string;
  title?: string;
}): { portfolio: Portfolio; folders: PortfolioFolder[] } {
  const portfolio: Portfolio = {
    id: randomId(),
    tenantId: input.tenantId,
    portfolioTypeId: input.portfolioTypeId,
    portfolioTypeVersionId: input.portfolioTypeVersionId,
    ownerUserId: input.ownerUserId,
    programmeId: input.programmeId,
    programmeVersionId: input.programmeVersionId,
    cohortId: input.cohortId,
    title: input.title ?? "Training portfolio",
    trainingStartDate: input.trainingStartDate,
    expectedCompletionDate: input.expectedCompletionDate,
    status: "active",
    visibility: "private",
    currentTrainingLevel: input.currentTrainingLevel,
    currentCurriculumVersionId: input.currentCurriculumVersionId
  };

  return {
    portfolio,
    folders: [
      {
        id: randomId(),
        portfolioId: portfolio.id,
        folderType: "training_level",
        name: "Current training",
        sortOrder: 0,
        includedInReviewsByDefault: true,
        status: "active",
        metadata: {}
      }
    ]
  };
}

export function createPortfolioType(input: {
  tenantId: string;
  name: string;
  description?: string;
  ownerRoleKey: string;
  defaultCurriculumFrameworkId?: string;
  defaultFormPackId?: string;
  ownerOrganisationId?: string;
  metadata?: Record<string, unknown>;
}): PortfolioType {
  const name = input.name.trim();
  const ownerRoleKey = input.ownerRoleKey.trim();
  if (!name) throw new Error("Portfolio type name is required.");
  if (!ownerRoleKey) throw new Error("Portfolio type owner role key is required.");

  return {
    id: randomId(),
    tenantId: input.tenantId,
    name,
    description: input.description?.trim() || undefined,
    ownerRoleKey,
    defaultCurriculumFrameworkId:
      input.defaultCurriculumFrameworkId?.trim() || undefined,
    defaultFormPackId: input.defaultFormPackId?.trim() || undefined,
    ownerOrganisationId: input.ownerOrganisationId?.trim() || undefined,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createPortfolioTypeVersion(input: {
  portfolioType: PortfolioType;
  versionLabel: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  defaultLayout?: Record<string, unknown>;
  defaultFolderRules?: Record<string, unknown>;
  defaultActivityTemplates?: Record<string, unknown>;
  defaultPermissions?: Record<string, unknown>;
  schema?: Record<string, unknown>;
  publicationStatus?: PortfolioTypeVersion["publicationStatus"];
  publishedAt?: string;
  publishedByUserId?: string;
  metadata?: Record<string, unknown>;
}): PortfolioTypeVersion {
  const versionLabel = input.versionLabel.trim();
  if (!versionLabel) throw new Error("Portfolio type version label is required.");
  if (input.effectiveTo && input.effectiveFrom && input.effectiveTo < input.effectiveFrom) {
    throw new Error("Portfolio type version end date must be on or after the start date.");
  }
  if (input.portfolioType.status !== "active") {
    throw new Error("Portfolio type versions require an active portfolio type.");
  }

  return {
    id: randomId(),
    portfolioTypeId: input.portfolioType.id,
    versionLabel,
    effectiveFrom: input.effectiveFrom,
    effectiveTo: input.effectiveTo,
    defaultLayout: input.defaultLayout ?? {},
    defaultFolderRules: input.defaultFolderRules ?? {},
    defaultActivityTemplates: input.defaultActivityTemplates ?? {},
    defaultPermissions: input.defaultPermissions ?? {},
    schema: input.schema ?? {},
    publicationStatus: input.publicationStatus ?? "draft",
    publishedAt: input.publishedAt,
    publishedByUserId: input.publishedByUserId?.trim() || undefined,
    metadata: input.metadata ?? {},
  };
}

export function createActivityTemplate(input: {
  tenantId: string;
  portfolioTypeId?: string;
  name: string;
  activityType: string;
  description?: string;
  iconKey?: string;
  ownerOrganisationId?: string;
  metadata?: Record<string, unknown>;
}): ActivityTemplate {
  const name = input.name.trim();
  const activityType = input.activityType.trim();
  if (!name) throw new Error("Activity template name is required.");
  if (!activityType) throw new Error("Activity template activity type is required.");

  return {
    id: randomId(),
    tenantId: input.tenantId,
    portfolioTypeId: input.portfolioTypeId?.trim() || undefined,
    name,
    activityType,
    description: input.description?.trim() || undefined,
    iconKey: input.iconKey?.trim() || undefined,
    ownerOrganisationId: input.ownerOrganisationId?.trim() || undefined,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createActivityTemplateVersion(input: {
  activityTemplate: ActivityTemplate;
  versionLabel: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  schema?: Record<string, unknown>;
  publicationStatus?: ActivityTemplateVersion["publicationStatus"];
  publishedAt?: string;
  publishedByUserId?: string;
  metadata?: Record<string, unknown>;
}): ActivityTemplateVersion {
  const versionLabel = input.versionLabel.trim();
  if (!versionLabel) throw new Error("Activity template version label is required.");
  if (input.effectiveTo && input.effectiveFrom && input.effectiveTo < input.effectiveFrom) {
    throw new Error("Activity template version end date must be on or after the start date.");
  }
  if (input.activityTemplate.status !== "active") {
    throw new Error("Activity template versions require an active activity template.");
  }

  return {
    id: randomId(),
    activityTemplateId: input.activityTemplate.id,
    versionLabel,
    effectiveFrom: input.effectiveFrom,
    effectiveTo: input.effectiveTo,
    schema: input.schema ?? {},
    publicationStatus: input.publicationStatus ?? "draft",
    publishedAt: input.publishedAt,
    publishedByUserId: input.publishedByUserId?.trim() || undefined,
    metadata: input.metadata ?? {},
  };
}

export function createActivityTemplateVisibilityRule(input: {
  activityTemplateVersion: ActivityTemplateVersion;
  roleKey: string;
  canCreate?: boolean;
  canView?: boolean;
  canEditBeforeSubmit?: boolean;
  canComment?: boolean;
  canMapToCurriculum?: boolean;
  constraints?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}): ActivityTemplateVisibilityRule {
  const roleKey = input.roleKey.trim();
  if (!roleKey) throw new Error("Activity template visibility role key is required.");

  return {
    id: randomId(),
    activityTemplateVersionId: input.activityTemplateVersion.id,
    roleKey,
    canCreate: input.canCreate ?? false,
    canView: input.canView ?? true,
    canEditBeforeSubmit: input.canEditBeforeSubmit ?? false,
    canComment: input.canComment ?? false,
    canMapToCurriculum: input.canMapToCurriculum ?? false,
    constraints: input.constraints ?? {},
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createPortfolioSettings(input: {
  portfolio: Portfolio;
  allowSupervisorComments?: boolean;
  allowTraineePrivateReflections?: boolean;
  allowExternalAssessors?: boolean;
  requireAiRedactionBeforeSubmit?: boolean;
  requireSupervisorAttestationForCaseImport?: boolean;
  settings?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}): PortfolioSettings {
  return {
    id: randomId(),
    portfolioId: input.portfolio.id,
    allowSupervisorComments: input.allowSupervisorComments ?? true,
    allowTraineePrivateReflections:
      input.allowTraineePrivateReflections ?? true,
    allowExternalAssessors: input.allowExternalAssessors ?? true,
    requireAiRedactionBeforeSubmit:
      input.requireAiRedactionBeforeSubmit ?? false,
    requireSupervisorAttestationForCaseImport:
      input.requireSupervisorAttestationForCaseImport ?? true,
    settings: input.settings ?? {},
    metadata: input.metadata ?? {},
  };
}

export function updatePortfolioSettings(
  settings: PortfolioSettings,
  input: Partial<
    Pick<
      PortfolioSettings,
      | "allowSupervisorComments"
      | "allowTraineePrivateReflections"
      | "allowExternalAssessors"
      | "requireAiRedactionBeforeSubmit"
      | "requireSupervisorAttestationForCaseImport"
      | "settings"
      | "metadata"
    >
  >
): PortfolioSettings {
  return {
    ...settings,
    ...input,
    settings: {
      ...settings.settings,
      ...(input.settings ?? {}),
    },
    metadata: {
      ...settings.metadata,
      ...(input.metadata ?? {}),
    },
  };
}

export function createTrainingStage(input: {
  portfolio: Portfolio;
  curriculumVersionId?: string;
  code: string;
  title: string;
  startsOn?: string;
  endsOn?: string;
  ltftPercent?: number;
  metadata?: Record<string, unknown>;
}): TrainingStage {
  const code = input.code.trim();
  const title = input.title.trim();
  if (!code) throw new Error("Training stage code is required.");
  if (!title) throw new Error("Training stage title is required.");
  if (input.endsOn && input.startsOn && input.endsOn < input.startsOn) {
    throw new Error("Training stage end date must be on or after the start date.");
  }
  const ltftPercent = input.ltftPercent ?? 100;
  if (ltftPercent <= 0 || ltftPercent > 100) {
    throw new Error("Training stage LTFT percent must be between 1 and 100.");
  }

  return {
    id: randomId(),
    portfolioId: input.portfolio.id,
    curriculumVersionId: input.curriculumVersionId?.trim() || undefined,
    code,
    title,
    startsOn: input.startsOn,
    endsOn: input.endsOn,
    ltftPercent,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createPortfolioFolder(input: {
  portfolio: Portfolio;
  trainingStage?: TrainingStage;
  parentFolderId?: string;
  folderType: PortfolioFolder["folderType"];
  name: string;
  description?: string;
  startsOn?: string;
  endsOn?: string;
  sortOrder?: number;
  includedInReviewsByDefault?: boolean;
  metadata?: Record<string, unknown>;
}): PortfolioFolder {
  const name = input.name.trim();
  if (!name) throw new Error("Portfolio folder name is required.");
  if (input.trainingStage?.status && input.trainingStage.status !== "active") {
    throw new Error("Portfolio folders require an active training stage.");
  }
  if (input.endsOn && input.startsOn && input.endsOn < input.startsOn) {
    throw new Error("Portfolio folder end date must be on or after the start date.");
  }

  return {
    id: randomId(),
    portfolioId: input.portfolio.id,
    trainingStageId: input.trainingStage?.id,
    parentFolderId: input.parentFolderId?.trim() || undefined,
    folderType: input.folderType,
    name,
    description: input.description?.trim() || undefined,
    startsOn: input.startsOn,
    endsOn: input.endsOn,
    sortOrder: input.sortOrder ?? 0,
    includedInReviewsByDefault: input.includedInReviewsByDefault ?? true,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createReviewPeriod(input: {
  portfolio: Portfolio;
  trainingStage?: TrainingStage;
  folder?: PortfolioFolder;
  name: string;
  reviewType: ReviewPeriod["reviewType"];
  startsOn?: string;
  endsOn?: string;
  lockedByUserId?: string;
  metadata?: Record<string, unknown>;
}): ReviewPeriod {
  const name = input.name.trim();
  if (!name) throw new Error("Review period name is required.");
  if (input.trainingStage?.status && input.trainingStage.status !== "active") {
    throw new Error("Review periods require an active training stage.");
  }
  if (input.folder?.status && input.folder.status !== "active") {
    throw new Error("Review periods require an active folder.");
  }
  if (input.endsOn && input.startsOn && input.endsOn < input.startsOn) {
    throw new Error("Review period end date must be on or after the start date.");
  }

  return {
    id: randomId(),
    portfolioId: input.portfolio.id,
    trainingStageId: input.trainingStage?.id,
    folderId: input.folder?.id,
    name,
    reviewType: input.reviewType,
    startsOn: input.startsOn,
    endsOn: input.endsOn,
    lockStatus: "open",
    lockedByUserId: input.lockedByUserId?.trim() || undefined,
    metadata: input.metadata ?? {},
  };
}

export function createCareerEntry(input: {
  portfolio: Portfolio;
  entryType: CareerEntry["entryType"];
  title: string;
  organisationId?: string;
  departmentId?: string;
  startsOn?: string;
  endsOn?: string;
  ltftPercent?: number;
  description?: string;
  verifiedByUserId?: string;
  verifiedAt?: string;
  metadata?: Record<string, unknown>;
}): CareerEntry {
  const title = input.title.trim();
  if (!title) throw new Error("Career entry title is required.");
  if (input.endsOn && input.startsOn && input.endsOn < input.startsOn) {
    throw new Error("Career entry end date must be on or after the start date.");
  }
  const ltftPercent = input.ltftPercent ?? 100;
  if (ltftPercent <= 0 || ltftPercent > 100) {
    throw new Error("Career entry LTFT percent must be between 1 and 100.");
  }

  return {
    id: randomId(),
    portfolioId: input.portfolio.id,
    entryType: input.entryType,
    title,
    organisationId: input.organisationId?.trim() || undefined,
    departmentId: input.departmentId?.trim() || undefined,
    startsOn: input.startsOn,
    endsOn: input.endsOn,
    ltftPercent,
    description: input.description?.trim() || undefined,
    verifiedByUserId: input.verifiedByUserId?.trim() || undefined,
    verifiedAt: input.verifiedAt,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createDraftActivity(input: {
  tenantId: string;
  portfolio: Portfolio;
  activityTemplateVersionId?: string;
  folderId?: string;
  trainingStageId?: string;
  reviewPeriodId?: string;
  placementId?: string;
  creatorUserId: string;
  activityType: string;
  title: string;
  occurredOn?: string;
  summary?: string;
  body?: Record<string, unknown>;
  visibility?: Activity["visibility"];
  sourceType?: string;
  sourceSystem?: string;
  sourceReference?: string;
}): Activity {
  return {
    id: randomId(),
    tenantId: input.tenantId,
    portfolioId: input.portfolio.id,
    activityTemplateVersionId: input.activityTemplateVersionId?.trim() || undefined,
    folderId: input.folderId?.trim() || undefined,
    trainingStageId: input.trainingStageId?.trim() || undefined,
    reviewPeriodId: input.reviewPeriodId?.trim() || undefined,
    placementId: input.placementId?.trim() || undefined,
    creatorUserId: input.creatorUserId,
    ownerUserId: input.portfolio.ownerUserId,
    activityType: input.activityType,
    title: input.title,
    occurredOn: input.occurredOn,
    summary: input.summary,
    body: input.body ?? {},
    visibility: input.visibility ?? "private",
    submissionStatus: "draft",
    redactionStatus: "not_checked",
    sourceType: input.sourceType?.trim() || "manual",
    sourceSystem: input.sourceSystem?.trim() || undefined,
    sourceReference: input.sourceReference?.trim() || undefined,
    tagIds: [],
    fileIds: [],
    curriculumNodeIds: []
  };
}

export function submitActivity(activity: Activity): Activity {
  if (activity.submissionStatus === "locked") {
    throw new Error("Locked activity cannot be submitted.");
  }

  return {
    ...activity,
    visibility: activity.visibility === "private" ? "supervisor_visible" : activity.visibility,
    submissionStatus: "submitted"
  };
}

export function filterActivitiesForViewerRole(
  activities: readonly Activity[],
  viewerRole: ActivityViewerRole
) {
  return activities.filter((activity) => canViewerRoleReadActivity(activity, viewerRole));
}

function canViewerRoleReadActivity(activity: Activity, viewerRole: ActivityViewerRole) {
  if (viewerRole === "portfolio_owner" || viewerRole === "trainee") return true;

  if (
    viewerRole === "clinical_supervisor" ||
    viewerRole === "educational_supervisor"
  ) {
    return (
      activity.visibility === "supervisor_visible" ||
      activity.visibility === "organisation_visible"
    );
  }

  if (viewerRole === "arcp_reviewer") {
    return (
      activity.visibility === "reviewer_visible" ||
      activity.visibility === "organisation_visible"
    );
  }

  return activity.visibility === "organisation_visible";
}

export function createActivityComment(input: {
  activityId: string;
  authorUserId: string;
  commentText: string;
  visibility?: ActivityComment["visibility"];
  parentCommentId?: string;
  submittedAt?: string;
}): ActivityComment {
  const commentText = input.commentText.trim();
  if (!commentText) throw new Error("Activity comment text is required.");

  return {
    id: randomId(),
    activityId: input.activityId,
    authorUserId: input.authorUserId,
    commentText,
    visibility: input.visibility ?? "supervisor_visible",
    submittedAt: input.submittedAt ?? new Date().toISOString(),
    parentCommentId: input.parentCommentId,
  };
}

export function createActivityRevision(input: {
  activityId: string;
  revisionNumber: number;
  changedByUserId: string;
  changeType: ActivityRevision["changeType"];
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  changeReason?: string;
  createdAt?: string;
  metadata?: Record<string, unknown>;
}): ActivityRevision {
  const activityId = input.activityId.trim();
  const changedByUserId = input.changedByUserId.trim();
  if (!activityId) throw new Error("Activity revision activity id is required.");
  if (!changedByUserId) throw new Error("Activity revision user id is required.");
  if (!Number.isInteger(input.revisionNumber) || input.revisionNumber < 1) {
    throw new Error("Activity revision number must be a positive integer.");
  }

  return {
    id: randomId(),
    activityId,
    revisionNumber: input.revisionNumber,
    changedByUserId,
    changeType: input.changeType,
    before: input.before ?? {},
    after: input.after ?? {},
    changeReason: input.changeReason?.trim() || undefined,
    createdAt: input.createdAt ?? new Date().toISOString(),
    metadata: input.metadata ?? {},
  };
}

export function createActivityFlag(input: {
  activityId: string;
  flagType: string;
  severity?: ActivityFlag["severity"];
  raisedByUserId?: string;
  sourceType?: ActivityFlag["sourceType"];
  status?: ActivityFlag["status"];
  resolvedByUserId?: string;
  resolvedAt?: string;
  createdAt?: string;
}): ActivityFlag {
  const flagType = input.flagType.trim();
  if (!flagType) throw new Error("Activity flag type is required.");

  return {
    id: randomId(),
    activityId: input.activityId,
    flagType,
    severity: input.severity ?? "warning",
    raisedByUserId: input.raisedByUserId,
    sourceType: input.sourceType ?? "user",
    status: input.status ?? "active",
    resolvedByUserId: input.resolvedByUserId,
    resolvedAt: input.resolvedAt,
    createdAt: input.createdAt ?? new Date().toISOString(),
  };
}

export function createActivityLink(input: {
  sourceActivityId: string;
  targetActivityId: string;
  linkType: ActivityLink["linkType"];
  createdByUserId?: string;
  createdAt?: string;
}): ActivityLink {
  if (input.sourceActivityId === input.targetActivityId) {
    throw new Error("Activity link target must differ from the source activity.");
  }

  return {
    id: randomId(),
    sourceActivityId: input.sourceActivityId,
    targetActivityId: input.targetActivityId,
    linkType: input.linkType,
    createdByUserId: input.createdByUserId,
    createdAt: input.createdAt ?? new Date().toISOString(),
  };
}

export function createActivityTag(input: {
  tenantId: string;
  name: string;
  tagType?: ActivityTag["tagType"];
  colourKey?: string;
  createdByUserId?: string;
  status?: ActivityTag["status"];
}): ActivityTag {
  const name = input.name.trim();
  if (!name) throw new Error("Activity tag name is required.");

  return {
    id: randomId(),
    tenantId: input.tenantId,
    name,
    tagType: input.tagType ?? "personal",
    colourKey: input.colourKey?.trim() || undefined,
    createdByUserId: input.createdByUserId,
    status: input.status ?? "active"
  };
}

export function assignActivityTag(input: {
  activity: Activity;
  tag: ActivityTag;
  taggedByUserId?: string;
  sourceType?: ActivityTagAssignment["sourceType"];
  createdAt?: string;
}): { activity: Activity; assignment: ActivityTagAssignment } {
  if (input.tag.status === "archived") {
    throw new Error("Archived activity tag cannot be assigned.");
  }

  return {
    activity: tagActivity(input.activity, input.tag.id),
    assignment: {
      id: randomId(),
      activityId: input.activity.id,
      tagId: input.tag.id,
      taggedByUserId: input.taggedByUserId,
      sourceType: input.sourceType ?? "user",
      createdAt: input.createdAt ?? new Date().toISOString()
    }
  };
}

export function createFollowUpActivity(input: {
  tenantId: string;
  portfolio: Portfolio;
  sourceActivity: Activity;
  creatorUserId: string;
  title?: string;
  summary?: string;
  activityType?: string;
  visibility?: Activity["visibility"];
  curriculumNodeId?: string;
}): { activity: Activity; link: ActivityLink } {
  const title = input.title?.trim() || `Follow-up: ${input.sourceActivity.title}`;
  const summary =
    input.summary?.trim() ||
    `Follow-up generated from ${input.sourceActivity.title}.`;
  const activityType = input.activityType?.trim() || "reflection";
  const draft = createDraftActivity({
    tenantId: input.tenantId,
    portfolio: input.portfolio,
    creatorUserId: input.creatorUserId,
    activityType,
    title,
    summary,
    visibility: input.visibility ?? input.sourceActivity.visibility,
    body: {
      note: summary,
      activityType,
      generatedFromActivityId: input.sourceActivity.id,
      followUpForTitle: input.sourceActivity.title,
      reflectionFocus: "Follow-up learning",
      sourceActivityType: input.sourceActivity.activityType
    }
  });
  const activity = submitActivity(
    mapActivityToCurriculum(tagActivity(draft, activityType), input.curriculumNodeId ?? "hlo1")
  );
  const link = createActivityLink({
    sourceActivityId: input.sourceActivity.id,
    targetActivityId: activity.id,
    linkType: "follow_up",
    createdByUserId: input.creatorUserId
  });

  return { activity, link };
}

export function createActivityAttachment(input: {
  activityId: string;
  tenantId: string;
  uploadedByUserId: string;
  originalFilename: string;
  storageProvider?: FileStorageProvider;
  storageBucket?: string;
  storageKey?: string;
  mimeType?: string;
  sizeBytes?: number;
  sha256Hash?: string;
  attachmentType?: ActivityAttachment["attachmentType"];
  caption?: string;
  redactionStatus?: ActivityAttachment["redactionStatus"];
  virusScanStatus?: ActivityAttachment["virusScanStatus"];
  createdAt?: string;
}): ActivityAttachment {
  const originalFilename = input.originalFilename.trim();
  if (!originalFilename) throw new Error("Attachment filename is required.");

  const fileId = randomId();
  const mimeType = input.mimeType?.trim() || "application/octet-stream";
  const caption = input.caption?.trim() || undefined;
  const storageProvider = input.storageProvider ?? "runtime";
  const storageBucket = input.storageBucket?.trim() || undefined;
  const storageKey =
    input.storageKey?.trim() ||
    createAttachmentStorageKey({
      storageProvider,
      storageBucket,
      activityId: input.activityId,
      fileId
    });

  return {
    id: randomId(),
    activityId: input.activityId,
    fileId,
    attachmentType: input.attachmentType ?? "upload",
    caption,
    redactionStatus: input.redactionStatus ?? "not_checked",
    virusScanStatus: input.virusScanStatus ?? "pending",
    uploadedByUserId: input.uploadedByUserId,
    file: {
      id: fileId,
      tenantId: input.tenantId,
      storageProvider,
      storageBucket,
      storageKey,
      originalFilename,
      mimeType,
      sizeBytes: Math.max(0, input.sizeBytes ?? 0),
      sha256Hash: input.sha256Hash?.trim() || `pending_${fileId}`
    },
    createdAt: input.createdAt ?? new Date().toISOString()
  };
}

export function createAttachmentStorageKey(input: {
  storageProvider?: FileStorageProvider;
  storageBucket?: string;
  activityId: string;
  fileId: string;
}) {
  const provider = input.storageProvider ?? "runtime";
  const bucket = input.storageBucket?.trim();
  return [provider, bucket, input.activityId, input.fileId]
    .filter((part): part is string => Boolean(part))
    .map((part) => part.trim().replaceAll("/", "_"))
    .join("/");
}

export function scanActivityAttachment(
  attachment: ActivityAttachment,
  input: { contentText?: string }
): ActivityAttachment {
  if (input.contentText === undefined) {
    return { ...attachment, virusScanStatus: "failed" };
  }

  const normalized = input.contentText.toLowerCase();
  const status: ActivityAttachment["virusScanStatus"] =
    normalized.includes("eicar") ||
    normalized.includes("malware") ||
    normalized.includes("virus")
      ? "infected"
      : "clean";

  return {
    ...attachment,
    virusScanStatus: status
  };
}

export function reviewActivityAttachmentRedaction(
  attachment: ActivityAttachment,
  input: {
    redactionStatus: Extract<
      ActivityAttachment["redactionStatus"],
      "passed" | "warning" | "blocked" | "human_approved"
    >;
  }
): ActivityAttachment {
  return {
    ...attachment,
    redactionStatus: input.redactionStatus
  };
}

export function getActivityAttachmentDownloadDecision(
  attachment: ActivityAttachment
): { allowed: boolean; reason?: string } {
  if (attachment.virusScanStatus === "clean") {
    return { allowed: true };
  }

  if (attachment.virusScanStatus === "infected") {
    return {
      allowed: false,
      reason: "Attachment is quarantined because virus scan found a threat."
    };
  }

  if (attachment.virusScanStatus === "failed") {
    return {
      allowed: false,
      reason: "Attachment download is blocked because virus scan failed."
    };
  }

  return {
    allowed: false,
    reason: "Attachment download is blocked until virus scan is clean."
  };
}

export function createActivityAttachmentDownloadToken(input: {
  portfolioId: string;
  activityId: string;
  attachmentId: string;
  expiresAt: string;
  secret: string;
}) {
  return runtimeSignature(`${input.secret}:${attachmentDownloadTokenPayload(input)}`);
}

export function verifyActivityAttachmentDownloadToken(input: {
  portfolioId: string;
  activityId: string;
  attachmentId: string;
  expiresAt: string;
  token: string;
  secret: string;
  now?: Date;
}) {
  const expiresAt = new Date(input.expiresAt);
  if (Number.isNaN(expiresAt.getTime())) return false;
  if (expiresAt.getTime() <= (input.now ?? new Date()).getTime()) return false;

  const expected = createActivityAttachmentDownloadToken(input);
  return input.token === expected;
}

export function attachFileMetadata(activity: Activity, file: FileMetadata): Activity {
  return {
    ...activity,
    fileIds: unique([...activity.fileIds, file.id])
  };
}

export function tagActivity(activity: Activity, tagId: string): Activity {
  return {
    ...activity,
    tagIds: unique([...activity.tagIds, tagId])
  };
}

export function mapActivityToCurriculum(activity: Activity, curriculumNodeId: string): Activity {
  return {
    ...activity,
    curriculumNodeIds: unique([...activity.curriculumNodeIds, curriculumNodeId])
  };
}

export function createActivityCurriculumMapping(input: {
  activity: Activity;
  portfolio: Portfolio;
  curriculumNodeId: string;
  curriculumVersionId?: string;
  mappingSource?: ActivityCurriculumMapping["mappingSource"];
  confidence?: number;
  mappedByUserId?: string;
  verifiedByUserId?: string;
  verifiedAt?: string;
  status?: ActivityCurriculumMapping["status"];
  notes?: string;
  metadata?: Record<string, unknown>;
}): ActivityCurriculumMapping {
  const curriculumNodeId = input.curriculumNodeId.trim();
  const curriculumVersionId =
    input.curriculumVersionId?.trim() ||
    input.portfolio.currentCurriculumVersionId?.trim();
  const mappedByUserId =
    input.mappedByUserId?.trim() || input.activity.creatorUserId;
  const verifiedByUserId = input.verifiedByUserId?.trim() || undefined;
  const notes = input.notes?.trim() || undefined;
  if (!curriculumNodeId) {
    throw new Error("Activity curriculum mapping node id is required.");
  }
  if (!curriculumVersionId) {
    throw new Error("Activity curriculum mapping curriculum version id is required.");
  }
  if (
    input.confidence !== undefined &&
    (!Number.isInteger(input.confidence) ||
      input.confidence < 0 ||
      input.confidence > 100)
  ) {
    throw new Error("Activity curriculum mapping confidence must be 0-100.");
  }

  return {
    id: randomId(),
    activityId: input.activity.id,
    curriculumNodeId,
    portfolioId: input.portfolio.id,
    curriculumVersionId,
    mappingSource: input.mappingSource ?? "trainee",
    confidence: input.confidence,
    mappedByUserId,
    verifiedByUserId,
    verifiedAt: input.verifiedAt,
    status: input.status ?? "accepted",
    notes,
    metadata: input.metadata ?? {},
  };
}

export function createPdpItem(input: {
  portfolioId: string;
  placementId?: string;
  reviewPeriodId?: string;
  title: string;
  learningNeed?: string;
  objective: string;
  actionPlan?: string;
  successCriteria?: string;
  targetDate?: string;
  priority?: PdpItem["priority"];
  createdByUserId?: string;
  curriculumNodeIds?: string[];
  sourceType?: string;
  sourceId?: string;
}): PdpItem {
  const title = input.title.trim();
  const objective = input.objective.trim();
  if (!title || !objective) {
    throw new Error("PDP title and objective are required.");
  }
  if (input.priority && !["low", "normal", "high"].includes(input.priority)) {
    throw new Error("PDP priority is not supported.");
  }

  return {
    id: randomId(),
    portfolioId: input.portfolioId,
    placementId: input.placementId?.trim() || undefined,
    reviewPeriodId: input.reviewPeriodId?.trim() || undefined,
    title,
    learningNeed: input.learningNeed?.trim() || undefined,
    objective,
    actionPlan: input.actionPlan?.trim() || undefined,
    successCriteria: input.successCriteria?.trim() || undefined,
    targetDate: input.targetDate,
    priority: input.priority ?? "normal",
    status: "planned",
    createdByUserId: input.createdByUserId,
    curriculumNodeIds: unique(input.curriculumNodeIds ?? []),
    evidenceActivityIds: [],
    sourceType: input.sourceType,
    sourceId: input.sourceId
  };
}

export function createPdpCurriculumMapping(input: {
  pdpItem: PdpItem;
  curriculumNodeId: string;
  mappedByUserId?: string;
  status?: PdpCurriculumMapping["status"];
  metadata?: Record<string, unknown>;
}): PdpCurriculumMapping {
  const curriculumNodeId = input.curriculumNodeId.trim();
  const mappedByUserId = input.mappedByUserId?.trim() || undefined;
  if (!curriculumNodeId) {
    throw new Error("PDP curriculum mapping node id is required.");
  }

  return {
    id: randomId(),
    pdpItemId: input.pdpItem.id,
    curriculumNodeId,
    mappedByUserId,
    status: input.status ?? "accepted",
    metadata: input.metadata ?? {},
  };
}

export function createPdpEvidenceLink(input: {
  pdpItem: PdpItem;
  activity: Activity;
  linkReason?: string;
  linkedByUserId?: string;
}): PdpEvidenceLink {
  const linkReason = input.linkReason?.trim() || undefined;
  const linkedByUserId = input.linkedByUserId?.trim() || undefined;

  return {
    id: randomId(),
    pdpItemId: input.pdpItem.id,
    activityId: input.activity.id,
    linkReason,
    linkedByUserId,
  };
}

export function linkPdpItemToActivity(pdpItem: PdpItem, activity: Activity): PdpItem {
  return {
    ...pdpItem,
    evidenceActivityIds: unique([...pdpItem.evidenceActivityIds, activity.id])
  };
}

export function updatePdpItemStatus(
  pdpItem: PdpItem,
  status: PdpItem["status"],
): PdpItem {
  return {
    ...pdpItem,
    status,
    achievedAt:
      status === "achieved"
        ? pdpItem.achievedAt ?? new Date().toISOString()
        : pdpItem.achievedAt,
  };
}

export function createPdpReview(input: {
  pdpItemId: string;
  reviewerUserId: string;
  comment: string;
  outcome: PdpReview["outcome"];
}): PdpReview {
  return {
    id: randomId(),
    pdpItemId: input.pdpItemId,
    reviewerUserId: input.reviewerUserId,
    reviewDate: new Date().toISOString().slice(0, 10),
    comment: input.comment.trim(),
    outcome: input.outcome,
    createdAt: new Date().toISOString()
  };
}

export function createPdpAction(input: {
  pdpItemId: string;
  title: string;
  description?: string;
  dueDate?: string;
  assignedToUserId?: string;
  sourceType?: string;
  sourceId?: string;
}): PdpAction {
  const title = input.title.trim();
  if (!title) {
    throw new Error("PDP action title is required.");
  }

  return {
    id: randomId(),
    pdpItemId: input.pdpItemId,
    title,
    description: input.description?.trim() || undefined,
    dueDate: input.dueDate?.trim() || undefined,
    assignedToUserId: input.assignedToUserId?.trim() || undefined,
    status: "open",
    sourceType: input.sourceType,
    sourceId: input.sourceId
  };
}

export function completePdpAction(action: PdpAction): PdpAction {
  return { ...action, status: "done" };
}

export function createPdpReviewSummary(input: {
  items: readonly PdpItem[];
  actions: readonly PdpAction[];
  reviews: readonly PdpReview[];
}): PdpReviewSummary {
  return {
    generatedAt: new Date().toISOString(),
    items: input.items
      .filter((item) => ["in_progress", "achieved"].includes(item.status))
      .map((item) => {
        const actions = input.actions.filter((action) => action.pdpItemId === item.id);
        const reviews = input.reviews.filter((review) => review.pdpItemId === item.id);
        return {
          id: item.id,
          title: item.title,
          status: item.status,
          evidenceCount: item.evidenceActivityIds.length,
          openActionCount: actions.filter((action) => action.status === "open").length,
          reviewCount: reviews.length,
          latestReviewComment: reviews[0]?.comment,
        };
      }),
  };
}

export function createCoverageSnapshot(input: {
  portfolio: Portfolio;
  curriculumVersionId: string;
  activities: readonly Activity[];
}): CoverageSnapshot {
  const submitted = input.activities.filter(
    (activity) =>
      activity.portfolioId === input.portfolio.id &&
      (activity.submissionStatus === "submitted" || activity.submissionStatus === "verified")
  );
  const curriculumNodeCounts: Record<string, number> = {};

  for (const activity of submitted) {
    for (const nodeId of activity.curriculumNodeIds) {
      curriculumNodeCounts[nodeId] = (curriculumNodeCounts[nodeId] ?? 0) + 1;
    }
  }

  return {
    portfolioId: input.portfolio.id,
    curriculumVersionId: input.curriculumVersionId,
    mappedSubmittedActivities: submitted.filter((activity) => activity.curriculumNodeIds.length > 0)
      .length,
    curriculumNodeCounts
  };
}

export function createCoverageSnapshotRecord(input: {
  portfolio: Portfolio;
  curriculumVersionId: string;
  reviewPeriodId?: string;
  activities: readonly Activity[];
  generatedAt?: string;
  generatedBy?: CoverageSnapshotRecord["generatedBy"];
  metadata?: Record<string, unknown>;
}): CoverageSnapshotRecord {
  if (!input.curriculumVersionId.trim()) {
    throw new Error("Coverage snapshot curriculum version id is required.");
  }

  const generatedBy = input.generatedBy ?? "rule_engine";
  if (!["rule_engine", "admin", "ai"].includes(generatedBy)) {
    throw new Error("Coverage snapshot generated_by is not supported.");
  }

  return {
    id: randomId(),
    portfolioId: input.portfolio.id,
    curriculumVersionId: input.curriculumVersionId,
    reviewPeriodId: input.reviewPeriodId,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    coverage: createCoverageSnapshot({
      portfolio: input.portfolio,
      curriculumVersionId: input.curriculumVersionId,
      activities: input.activities,
    }),
    generatedBy,
    metadata: input.metadata ?? {},
  };
}

function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)];
}

function randomId() {
  return globalThis.crypto?.randomUUID?.() ?? `id_${Math.random().toString(36).slice(2)}`;
}

function attachmentDownloadTokenPayload(input: {
  portfolioId: string;
  activityId: string;
  attachmentId: string;
  expiresAt: string;
}) {
  return [
    input.portfolioId,
    input.activityId,
    input.attachmentId,
    input.expiresAt
  ].join(":");
}

function runtimeSignature(value: string) {
  let left = 0x811c9dc5;
  let right = 0x01000193;

  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    left ^= code;
    left = Math.imul(left, 0x01000193) >>> 0;
    right ^= code + index;
    right = Math.imul(right, 0x811c9dc5) >>> 0;
  }

  return `${left.toString(16).padStart(8, "0")}${right
    .toString(16)
    .padStart(8, "0")}`;
}
