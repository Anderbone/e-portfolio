import type { Context, Hono } from "hono";
import {
  attachFileMetadata,
  createActivityAttachment,
  createActivityAttachmentDownloadToken,
  createCoverageSnapshot,
  createCoverageSnapshotRecord,
  createActivityComment,
  createActivityCurriculumMapping,
  createActivityFlag,
  createActivityLink,
  createActivityRevision,
  createActivityTag,
  createCaseLogSafetyCheck,
  createCareerEntry,
  createPortfolioFolder,
  createReviewPeriod,
  createTrainingStage,
  createPortfolioSettings,
  createPortfolioType,
  createPortfolioTypeVersion,
  createActivityTemplate,
  createActivityTemplateVersion,
  createActivityTemplateVisibilityRule,
  assignActivityTag,
  createFollowUpActivity,
  createDraftActivity,
  completePdpAction,
  createPdpAction,
  createPdpCurriculumMapping,
  createPdpEvidenceLink,
  createPdpItem,
  createPdpReview,
  createPdpReviewSummary,
  filterActivitiesForViewerRole,
  getActivityAttachmentDownloadDecision,
  linkPdpItemToActivity,
  mapActivityToCurriculum,
  normalizeCaseLogContext,
  reviewActivityAttachmentRedaction,
  scanActivityAttachment,
  submitActivity,
  tagActivity,
  updatePdpItemStatus,
  updatePortfolioSettings,
  verifyActivityAttachmentDownloadToken
} from "@eportfolio/feature/evidence/service";
import type { ActivityViewerRole } from "@eportfolio/feature/evidence/service";
import type { Activity } from "@eportfolio/feature/evidence/types";
import { createEvidenceRepository } from "@eportfolio/feature/evidence/repo";
import { createUploadedCertificateEvidence } from "@eportfolio/feature/compliance/service";
import { createComplianceRepo } from "@eportfolio/feature/compliance/repo";
import { createNotificationRepo, createTaskRepo } from "@eportfolio/feature/platform/repo";
import { createInAppNotification, createWorkflowTask } from "@eportfolio/feature/platform/service";
import { canSupervisorAccessPortfolio } from "@eportfolio/feature/supervision/service";
import {
  createRuntimeFileContent,
  createRuntimeFileContentFromBytes,
  runtimeFileContentBytes,
} from "@eportfolio/feature/shared/storage";
import { runtimeStore } from "../../runtime-store.js";

const repository = createEvidenceRepository({
  fallback: {
    portfolio: runtimeStore.portfolio,
    activities: runtimeStore.activities,
    activityAttachments: runtimeStore.activityAttachments,
    fileContents: runtimeStore.fileContents,
    activityComments: runtimeStore.activityComments,
    activityRevisions: runtimeStore.activityRevisions,
    activityCurriculumMappings: runtimeStore.activityCurriculumMappings,
    activityFlags: runtimeStore.activityFlags,
    activityLinks: runtimeStore.activityLinks,
    caseLogSafetyChecks: runtimeStore.caseLogSafetyChecks,
    portfolioSettings: runtimeStore.portfolioSettings,
    trainingStages: runtimeStore.trainingStages,
    portfolioFolders: runtimeStore.portfolioFolders,
    reviewPeriods: runtimeStore.reviewPeriods,
    careerEntries: runtimeStore.careerEntries,
    portfolioTypes: runtimeStore.portfolioTypes,
    portfolioTypeVersions: runtimeStore.portfolioTypeVersions,
    activityTemplates: runtimeStore.activityTemplates,
    activityTemplateVersions: runtimeStore.activityTemplateVersions,
    activityTemplateVisibilityRules: runtimeStore.activityTemplateVisibilityRules,
    tags: runtimeStore.tags,
    activityTagAssignments: runtimeStore.activityTagAssignments,
    pdpItems: runtimeStore.pdpItems,
    pdpEvidenceLinks: runtimeStore.pdpEvidenceLinks,
    pdpCurriculumMappings: runtimeStore.pdpCurriculumMappings,
    coverageSnapshots: runtimeStore.coverageSnapshots,
    pdpActions: runtimeStore.pdpActions,
    pdpReviews: runtimeStore.pdpReviews
  }
});
const taskRepo = createTaskRepo({ tasks: runtimeStore.tasks });
const notificationRepo = createNotificationRepo({
  notifications: runtimeStore.notifications,
  preferences: runtimeStore.notificationPreferences,
  templates: runtimeStore.notificationTemplates,
});
const complianceRepo = createComplianceRepo({
  exportJobs: runtimeStore.exportJobs,
  auditEvents: runtimeStore.auditEvents,
  importBatches: runtimeStore.importBatches,
  importRows: runtimeStore.importRows,
  importTemplates: runtimeStore.importTemplates,
  retentionPolicies: runtimeStore.retentionPolicies,
  archiveJobs: runtimeStore.archiveJobs,
  examTypes: runtimeStore.examTypes,
  examDiets: runtimeStore.examDiets,
  examResults: runtimeStore.examResults,
  mandatoryEvidenceItems: runtimeStore.mandatoryEvidenceItems,
  certificationRecords: runtimeStore.certificationRecords,
  trainingTimeRecords: runtimeStore.trainingTimeRecords,
  activities: runtimeStore.activities,
});
const attachmentDownloadSigningSecret =
  process.env.ATTACHMENT_DOWNLOAD_SIGNING_SECRET ?? "runtime_attachment_secret";
const supportedActivityTypes = [
  "reflection",
  "case_log",
  "certificate",
  "supervision_note",
  "qip",
  "teaching_attendance",
  "imported_hospital_case",
] as const;
type SupportedActivityType = (typeof supportedActivityTypes)[number];
const supportedActivityVisibilities = [
  "private",
  "supervisor_visible",
  "reviewer_visible",
  "organisation_visible",
] as const;
type SupportedActivityVisibility = (typeof supportedActivityVisibilities)[number];
const supportedActivityFlagSeverities = ["info", "warning", "critical"] as const;
type SupportedActivityFlagSeverity =
  (typeof supportedActivityFlagSeverities)[number];
const supportedActivityFlagSourceTypes = ["user", "ai", "rule", "auditor"] as const;
type SupportedActivityFlagSourceType =
  (typeof supportedActivityFlagSourceTypes)[number];
const supportedActivityLinkTypes = [
  "follow_up",
  "supports",
  "references",
  "correction",
  "replaces",
  "generated_from",
] as const;
type SupportedActivityLinkType = (typeof supportedActivityLinkTypes)[number];
const supportedActivityCurriculumMappingSources = [
  "trainee",
  "supervisor",
  "assessor",
  "rule",
  "ai_suggestion",
  "migration",
] as const;
type SupportedActivityCurriculumMappingSource =
  (typeof supportedActivityCurriculumMappingSources)[number];
const supportedActivityCurriculumMappingStatuses = [
  "suggested",
  "accepted",
  "rejected",
  "verified",
  "retired",
] as const;
type SupportedActivityCurriculumMappingStatus =
  (typeof supportedActivityCurriculumMappingStatuses)[number];
const supportedActivityTagTypes = [
  "personal",
  "programme_required",
  "deanery_required",
  "system",
  "ai_suggested",
] as const;
type SupportedActivityTagType = (typeof supportedActivityTagTypes)[number];
const supportedActivityAttachmentTypes = [
  "upload",
  "generated_pdf",
  "imported_document",
  "image",
  "certificate",
] as const;
type SupportedActivityAttachmentType =
  (typeof supportedActivityAttachmentTypes)[number];
const supportedAttachmentStorageProviders = [
  "runtime",
  "s3",
  "gcs",
  "azure_blob",
] as const;
type SupportedAttachmentStorageProvider =
  (typeof supportedAttachmentStorageProviders)[number];
const supportedActivityAttachmentReviewStatuses = [
  "passed",
  "warning",
  "blocked",
  "human_approved",
] as const;
type SupportedActivityAttachmentReviewStatus =
  (typeof supportedActivityAttachmentReviewStatuses)[number];
type UploadedRuntimeFile = {
  name?: string;
  type?: string;
  size?: number;
  arrayBuffer(): Promise<ArrayBuffer>;
};
type ActivityAttachmentUploadBody = {
  originalFilename?: unknown;
  mimeType?: unknown;
  sizeBytes?: unknown;
  sha256Hash?: unknown;
  attachmentType?: unknown;
  caption?: unknown;
  storageProvider?: unknown;
  storageBucket?: unknown;
  contentText?: unknown;
  contentFile?: UploadedRuntimeFile;
  certificateName?: unknown;
  provider?: unknown;
  issuedOn?: unknown;
  expiresOn?: unknown;
};
const supportedActivityViewerRoles = [
  "portfolio_owner",
  "trainee",
  "clinical_supervisor",
  "educational_supervisor",
  "arcp_reviewer",
  "programme_admin",
  "tenant_admin",
  "auditor",
] as const satisfies readonly ActivityViewerRole[];
const activityContextFields = {
  reflection: { date: "reflectionDate", detail: "reflectionFocus" },
  case_log: { date: "encounterDate", detail: "clinicalSetting" },
  certificate: { date: "certificateDate", detail: "certificateProvider" },
  supervision_note: { date: "sessionDate", detail: "supervisorName" },
  qip: { date: "qipDate", detail: "qipTopic" },
  teaching_attendance: { date: "teachingDate", detail: "teachingTopic" },
  imported_hospital_case: { date: "importedAt", detail: "sourceSystem" },
} as const satisfies Record<SupportedActivityType, { date: string; detail: string }>;

function parseActivityType(value: unknown): SupportedActivityType | undefined {
  return typeof value === "string" &&
    supportedActivityTypes.includes(value as SupportedActivityType)
    ? (value as SupportedActivityType)
    : undefined;
}

function parseActivityVisibility(value: unknown): SupportedActivityVisibility | undefined {
  return typeof value === "string" &&
    supportedActivityVisibilities.includes(value as SupportedActivityVisibility)
    ? (value as SupportedActivityVisibility)
    : undefined;
}

function parseActivityFlagSeverity(
  value: unknown,
): SupportedActivityFlagSeverity | undefined {
  return typeof value === "string" &&
    supportedActivityFlagSeverities.includes(
      value as SupportedActivityFlagSeverity,
    )
    ? (value as SupportedActivityFlagSeverity)
    : undefined;
}

function parseActivityFlagSourceType(
  value: unknown,
): SupportedActivityFlagSourceType | undefined {
  return typeof value === "string" &&
    supportedActivityFlagSourceTypes.includes(
      value as SupportedActivityFlagSourceType,
    )
    ? (value as SupportedActivityFlagSourceType)
    : undefined;
}

function parseActivityLinkType(
  value: unknown,
): SupportedActivityLinkType | undefined {
  return typeof value === "string" &&
    supportedActivityLinkTypes.includes(value as SupportedActivityLinkType)
    ? (value as SupportedActivityLinkType)
    : undefined;
}

function parseActivityCurriculumMappingSource(
  value: unknown,
): SupportedActivityCurriculumMappingSource | undefined {
  return typeof value === "string" &&
    supportedActivityCurriculumMappingSources.includes(
      value as SupportedActivityCurriculumMappingSource,
    )
    ? (value as SupportedActivityCurriculumMappingSource)
    : undefined;
}

function parseActivityCurriculumMappingStatus(
  value: unknown,
): SupportedActivityCurriculumMappingStatus | undefined {
  return typeof value === "string" &&
    supportedActivityCurriculumMappingStatuses.includes(
      value as SupportedActivityCurriculumMappingStatus,
    )
    ? (value as SupportedActivityCurriculumMappingStatus)
    : undefined;
}

function parseActivityTagType(
  value: unknown,
): SupportedActivityTagType | undefined {
  return typeof value === "string" &&
    supportedActivityTagTypes.includes(value as SupportedActivityTagType)
    ? (value as SupportedActivityTagType)
    : undefined;
}

function parseActivityAttachmentType(
  value: unknown,
): SupportedActivityAttachmentType | undefined {
  return typeof value === "string" &&
    supportedActivityAttachmentTypes.includes(
      value as SupportedActivityAttachmentType,
    )
    ? (value as SupportedActivityAttachmentType)
    : undefined;
}

function parseAttachmentStorageProvider(
  value: unknown,
): SupportedAttachmentStorageProvider | undefined {
  return typeof value === "string" &&
    supportedAttachmentStorageProviders.includes(
      value as SupportedAttachmentStorageProvider,
    )
    ? (value as SupportedAttachmentStorageProvider)
    : undefined;
}

function parseActivityAttachmentReviewStatus(
  value: unknown,
): SupportedActivityAttachmentReviewStatus | undefined {
  return typeof value === "string" &&
    supportedActivityAttachmentReviewStatuses.includes(
      value as SupportedActivityAttachmentReviewStatus,
    )
    ? (value as SupportedActivityAttachmentReviewStatus)
    : undefined;
}

function parseActivityViewerRole(value: unknown): ActivityViewerRole | undefined {
  return typeof value === "string" &&
    supportedActivityViewerRoles.includes(value as ActivityViewerRole)
    ? (value as ActivityViewerRole)
    : undefined;
}

async function parseActivityAttachmentUploadBody(
  c: Context,
): Promise<ActivityAttachmentUploadBody> {
  const contentType = c.req.header("content-type") ?? "";
  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    return (await c.req.json().catch(() => ({}))) as ActivityAttachmentUploadBody;
  }

  const formData = await c.req.formData();
  const contentFile = uploadedRuntimeFile(
    formData.get("file") ?? formData.get("attachmentFile"),
  );
  return {
    originalFilename: formString(formData, "originalFilename") ?? contentFile?.name,
    mimeType: formString(formData, "mimeType") ?? contentFile?.type,
    sizeBytes: formNumber(formData, "sizeBytes") ?? contentFile?.size,
    sha256Hash: formString(formData, "sha256Hash"),
    attachmentType: formString(formData, "attachmentType"),
    caption: formString(formData, "caption"),
    storageProvider: formString(formData, "storageProvider"),
    storageBucket: formString(formData, "storageBucket"),
    certificateName: formString(formData, "certificateName"),
    provider: formString(formData, "provider"),
    issuedOn: formString(formData, "issuedOn"),
    expiresOn: formString(formData, "expiresOn"),
    contentFile,
  };
}

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : undefined;
}

function formNumber(formData: FormData, key: string) {
  const value = formString(formData, key);
  if (!value) return undefined;

  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function uploadedRuntimeFile(value: FormDataEntryValue | null): UploadedRuntimeFile | undefined {
  if (
    value &&
    typeof value === "object" &&
    "arrayBuffer" in value &&
    typeof value.arrayBuffer === "function"
  ) {
    return value as UploadedRuntimeFile;
  }

  return undefined;
}

function uploadString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function uploadIsoDate(value: unknown) {
  const text = uploadString(value);
  if (!text || Number.isNaN(Date.parse(text))) return undefined;
  return text.slice(0, 10);
}

async function createAttachmentContentFromUpload(input: {
  body: ActivityAttachmentUploadBody;
  fileId: string;
  activityId: string;
  originalFilename: string;
  storageProvider?: "runtime" | "s3" | "gcs" | "azure_blob";
  storageBucket?: string;
  storageKey?: string;
  mimeType: string;
}) {
  if (input.body.contentFile) {
    return createRuntimeFileContentFromBytes({
      fileId: input.fileId,
      activityId: input.activityId,
      originalFilename: input.originalFilename,
      storageProvider: input.storageProvider,
      storageBucket: input.storageBucket,
      storageKey: input.storageKey,
      mimeType: input.mimeType,
      contentBytes: await input.body.contentFile.arrayBuffer(),
    });
  }

  if (typeof input.body.contentText === "string") {
    return createRuntimeFileContent({
      fileId: input.fileId,
      activityId: input.activityId,
      originalFilename: input.originalFilename,
      storageProvider: input.storageProvider,
      storageBucket: input.storageBucket,
      storageKey: input.storageKey,
      mimeType: input.mimeType,
      contentText: input.body.contentText,
    });
  }

  return undefined;
}

function activityBody(input: {
  activityType: SupportedActivityType;
  summary?: string;
  context?: { date?: unknown; detail?: unknown };
  caseLog?: Record<string, unknown>;
}) {
  const fields = activityContextFields[input.activityType];
  const body: Record<string, unknown> = {
    note: input.summary ?? "",
    activityType: input.activityType,
  };
  if (input.activityType === "case_log") {
    Object.assign(
      body,
      normalizeCaseLogContext({
        ...input.caseLog,
        caseDate: input.context?.date,
        setting: input.context?.detail,
      }),
    );
    return body;
  }
  if (typeof input.context?.date === "string" && input.context.date.trim()) {
    body[fields.date] = input.context.date.trim();
  }
  if (typeof input.context?.detail === "string" && input.context.detail.trim()) {
    body[fields.detail] = input.context.detail.trim();
  }
  return body;
}

function activityRevisionSnapshot(activity: Activity): Record<string, unknown> {
  return {
    id: activity.id,
    portfolioId: activity.portfolioId,
    title: activity.title,
    summary: activity.summary,
    body: activity.body,
    submissionStatus: activity.submissionStatus,
    visibility: activity.visibility,
    redactionStatus: activity.redactionStatus,
    activityTemplateVersionId: activity.activityTemplateVersionId,
    folderId: activity.folderId,
    trainingStageId: activity.trainingStageId,
    reviewPeriodId: activity.reviewPeriodId,
    placementId: activity.placementId,
    occurredOn: activity.occurredOn,
    sourceType: activity.sourceType,
    sourceSystem: activity.sourceSystem,
    sourceReference: activity.sourceReference,
    tagIds: activity.tagIds,
    fileIds: activity.fileIds,
    curriculumNodeIds: activity.curriculumNodeIds,
  };
}

async function defaultActivityTemplateVersionId(activityType: string) {
  const templates = await repository.listActivityTemplates(runtimeStore.portfolio.tenantId);
  const template = templates.find(
    (item) => item.activityType === activityType && item.status === "active",
  );
  if (!template) return undefined;

  return (
    await repository.listActivityTemplateVersions(template.id)
  ).find((version) => version.publicationStatus === "published")?.id;
}

export function registerEvidenceApi(api: Hono) {
  api.get("/activity-templates", async (c) => {
    const activityTemplates = await repository.listActivityTemplates(
      runtimeStore.portfolio.tenantId,
    );
    const activityTemplateVersions = (
      await Promise.all(
        activityTemplates.map((template) =>
          repository.listActivityTemplateVersions(template.id),
        ),
      )
    ).flat();
    const activityTemplateVisibilityRules = (
      await Promise.all(
        activityTemplateVersions.map((version) =>
          repository.listActivityTemplateVisibilityRules(version.id),
        ),
      )
    ).flat();

    return c.json({
      activityTemplates,
      activityTemplateVersions,
      activityTemplateVisibilityRules,
    });
  });

  api.post("/activity-templates/structured-reflection", async (c) => {
    const activityTemplates = await repository.listActivityTemplates(
      runtimeStore.portfolio.tenantId,
    );
    const reflectionTemplate =
      activityTemplates.find(
        (template) =>
          template.name === "Structured Reflection" &&
          template.activityType === "reflection" &&
          template.status === "active",
      ) ??
      (await repository.saveActivityTemplate(
        createActivityTemplate({
          tenantId: runtimeStore.portfolio.tenantId,
          portfolioTypeId: runtimeStore.portfolio.portfolioTypeId,
          name: "Structured Reflection",
          activityType: "reflection",
          description: "Structured reflective practice entry template.",
          iconKey: "notebook-pen",
          ownerOrganisationId: "10000000-0000-0000-0000-000000000002",
          metadata: { source: "activity_template_admin" },
        }),
      ));

    const existingVersion = (
      await repository.listActivityTemplateVersions(reflectionTemplate.id)
    ).find(
      (version) =>
        version.versionLabel === "2027 structured reflection" &&
        version.publicationStatus === "published",
    );
    if (existingVersion) {
      return c.json({
        activityTemplate: reflectionTemplate,
        activityTemplateVersion: existingVersion,
        visibilityRules: await repository.listActivityTemplateVisibilityRules(
          existingVersion.id,
        ),
      });
    }

    const version = await repository.saveActivityTemplateVersion(
      createActivityTemplateVersion({
        activityTemplate: reflectionTemplate,
        versionLabel: "2027 structured reflection",
        effectiveFrom: "2027-08-01T00:00:00.000Z",
        schema: {
          fields: ["reflectionDate", "reflectionFocus", "summary", "learningNeed"],
          required: ["reflectionFocus", "summary"],
          layout: ["context", "reflection", "learning_plan"],
        },
        publicationStatus: "published",
        publishedAt: "2026-06-30T10:30:00.000Z",
        publishedByUserId: "admin_1",
        metadata: { source: "activity_template_admin" },
      }),
    );
    const visibilityRules = await Promise.all(
      [
        createActivityTemplateVisibilityRule({
          activityTemplateVersion: version,
          roleKey: "trainee",
          canCreate: true,
          canView: true,
          canEditBeforeSubmit: true,
          canMapToCurriculum: true,
          constraints: { draftPrivateByDefault: true },
          metadata: { source: "activity_template_admin" },
        }),
        createActivityTemplateVisibilityRule({
          activityTemplateVersion: version,
          roleKey: "educational_supervisor",
          canView: true,
          canComment: true,
          constraints: { submittedOnly: true },
          metadata: { source: "activity_template_admin" },
        }),
      ].map((rule) => repository.saveActivityTemplateVisibilityRule(rule)),
    );

    return c.json(
      {
        activityTemplate: reflectionTemplate,
        activityTemplateVersion: version,
        visibilityRules,
      },
      201,
    );
  });

  api.get("/portfolio-types", async (c) => {
    const portfolioTypes = await repository.listPortfolioTypes(
      runtimeStore.portfolio.tenantId,
    );
    const portfolioTypeVersions = (
      await Promise.all(
        portfolioTypes.map((portfolioType) =>
          repository.listPortfolioTypeVersions(portfolioType.id),
        ),
      )
    ).flat();

    return c.json({ portfolioTypes, portfolioTypeVersions });
  });

  api.post("/portfolio-types/psychiatry-trainee-review-layout", async (c) => {
    const portfolioTypes = await repository.listPortfolioTypes(
      runtimeStore.portfolio.tenantId,
    );
    const psychiatryPortfolioType =
      portfolioTypes.find(
        (portfolioType) =>
          portfolioType.name === "Psychiatry Trainee" &&
          portfolioType.status === "active",
      ) ??
      (await repository.savePortfolioType(
        createPortfolioType({
          tenantId: runtimeStore.portfolio.tenantId,
          name: "Psychiatry Trainee",
          description:
            "Default portfolio type for psychiatry training portfolios.",
          ownerRoleKey: "trainee",
          ownerOrganisationId: "10000000-0000-0000-0000-000000000002",
          metadata: { source: "portfolio_type_admin" },
        }),
      ));

    const existingVersion = (
      await repository.listPortfolioTypeVersions(psychiatryPortfolioType.id)
    ).find(
      (version) =>
        version.versionLabel === "2027 review layout" &&
        version.publicationStatus === "published",
    );
    if (existingVersion) return c.json({ version: existingVersion }, 200);

    const version = createPortfolioTypeVersion({
      portfolioType: psychiatryPortfolioType,
      versionLabel: "2027 review layout",
      effectiveFrom: "2027-08-01T00:00:00.000Z",
      defaultLayout: {
        sections: [
          "career_history",
          "placement_folders",
          "activities",
          "pdp",
          "annual_review",
        ],
      },
      defaultFolderRules: {
        createTrainingLevelFolders: true,
        createPlacementFoldersFromCareerHistory: true,
        requireReviewPeriodForPlacementFolders: true,
      },
      defaultActivityTemplates: {
        enabledTypes: [
          "reflection",
          "case_log",
          "supervision_note",
          "certificate",
          "qip",
        ],
      },
      defaultPermissions: {
        ownerRole: "trainee",
        supervisorCanComment: true,
        reviewerCanReadSubmitted: true,
        externalAssessorsDefault: false,
      },
      schema: { trainingLevels: ["CT1", "CT2", "CT3"], reviewCadence: "annual" },
      publicationStatus: "published",
      publishedAt: "2026-06-30T10:00:00.000Z",
      publishedByUserId: "admin_1",
      metadata: { source: "portfolio_type_admin" },
    });

    return c.json(
      { version: await repository.savePortfolioTypeVersion(version) },
      201,
    );
  });

  api.get("/portfolios", async (c) => c.json({ portfolios: await repository.listPortfolios() }));

  api.get("/portfolios/:id", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    return c.json({ portfolio });
  });

  api.get("/portfolios/:id/settings", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const settings =
      (await repository.getPortfolioSettings(portfolio.id)) ??
      (await repository.savePortfolioSettings(
        createPortfolioSettings({
          portfolio,
          metadata: { source: "portfolio_settings_default" },
        }),
      ));

    return c.json({ settings });
  });

  api.post("/portfolios/:id/settings/strict-submission", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const current =
      (await repository.getPortfolioSettings(portfolio.id)) ??
      createPortfolioSettings({
        portfolio,
        metadata: { source: "portfolio_settings_default" },
      });
    const settings = updatePortfolioSettings(current, {
      allowExternalAssessors: false,
      requireAiRedactionBeforeSubmit: true,
      requireSupervisorAttestationForCaseImport: true,
      settings: {
        submissionGovernanceProfile: "strict",
      },
      metadata: {
        updatedByUserId: "admin_1",
        updateReason: "strict_submission_governance",
      },
    });

    return c.json(
      { settings: await repository.savePortfolioSettings(settings) },
      200,
    );
  });

  api.get("/portfolios/:id/career-history", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    return c.json({
      careerEntries: await repository.listCareerEntries(portfolio.id),
    });
  });

  api.post("/portfolios/:id/career-history/training-post", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const existingEntry = (await repository.listCareerEntries(portfolio.id)).find(
      (entry) =>
        entry.title === "CT1 liaison psychiatry training post" &&
        entry.status === "active",
    );
    if (existingEntry) return c.json({ careerEntry: existingEntry }, 200);

    const careerEntry = createCareerEntry({
      portfolio,
      entryType: "training_post",
      title: "CT1 liaison psychiatry training post",
      organisationId: "10000000-0000-0000-0000-000000000127",
      departmentId: "10000000-0000-0000-0000-00000000012d",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03",
      ltftPercent: 80,
      description: "Verified training post linked to liaison placement capacity.",
      verifiedByUserId: "admin_1",
      verifiedAt: "2026-06-30T09:00:00.000Z",
      metadata: { source: "career_history_page" },
    });

    return c.json(
      { careerEntry: await repository.saveCareerEntry(careerEntry) },
      201,
    );
  });

  api.get("/portfolios/:id/folder-review-setup", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    return c.json({
      trainingStages: await repository.listTrainingStages(portfolio.id),
      portfolioFolders: await repository.listPortfolioFolders(portfolio.id),
      reviewPeriods: await repository.listReviewPeriods(portfolio.id),
    });
  });

  api.post("/portfolios/:id/folder-review-setup/liaison-placement", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const stages = await repository.listTrainingStages(portfolio.id);
    const existingStage =
      stages.find((stage) => stage.code === "CT1" && stage.status === "active") ??
      createTrainingStage({
        portfolio,
        code: "CT1",
        title: "Core Training Year 1",
        startsOn: "2026-08-05",
        endsOn: "2027-08-03",
        ltftPercent: 100,
        metadata: { source: "folder_review_setup" },
      });
    const stage = stages.some((item) => item.id === existingStage.id)
      ? existingStage
      : await repository.saveTrainingStage(existingStage);

    const existingFolder = (
      await repository.listPortfolioFolders(portfolio.id)
    ).find(
      (folder) =>
        folder.name === "Liaison psychiatry placement folder" &&
        folder.status === "active",
    );
    if (existingFolder) {
      const existingReview = (await repository.listReviewPeriods(portfolio.id)).find(
        (period) =>
          period.folderId === existingFolder.id &&
          period.name === "Liaison placement review" &&
          period.lockStatus === "open",
      );
      return c.json(
        {
          trainingStage: stage,
          portfolioFolder: existingFolder,
          reviewPeriod: existingReview,
        },
        200,
      );
    }

    const folder = await repository.savePortfolioFolder(
      createPortfolioFolder({
        portfolio,
        trainingStage: stage,
        folderType: "placement",
        name: "Liaison psychiatry placement folder",
        description: "Placement folder for liaison psychiatry evidence.",
        startsOn: "2027-02-04",
        endsOn: "2027-08-03",
        sortOrder: 20,
        includedInReviewsByDefault: true,
        metadata: { source: "folder_review_setup" },
      }),
    );
    const reviewPeriod = await repository.saveReviewPeriod(
      createReviewPeriod({
        portfolio,
        trainingStage: stage,
        folder,
        name: "Liaison placement review",
        reviewType: "placement",
        startsOn: "2027-02-04",
        endsOn: "2027-08-03",
        metadata: { source: "folder_review_setup" },
      }),
    );

    return c.json(
      { trainingStage: stage, portfolioFolder: folder, reviewPeriod },
      201,
    );
  });

  api.get("/portfolios/:id/activities", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const requestedViewerRole = c.req.query("viewerRole");
    if (
      requestedViewerRole !== undefined &&
      !parseActivityViewerRole(requestedViewerRole)
    ) {
      return c.json({ error: "unsupported activity viewer role" }, 400);
    }

    const viewerRole =
      parseActivityViewerRole(requestedViewerRole) ?? "portfolio_owner";
    const activities = filterActivitiesForViewerRole(
      await repository.listActivities(portfolio.id),
      viewerRole,
    );

    return c.json({
      activities,
      viewerRole,
      coverage: createCoverageSnapshot({
        portfolio,
        curriculumVersionId: portfolio.currentCurriculumVersionId ?? "curriculum_2026",
        activities
      })
    });
  });

  api.get("/portfolios/:id/coverage-snapshots", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    return c.json({
      coverageSnapshots: await repository.listCoverageSnapshots(portfolio.id),
    });
  });

  api.post("/portfolios/:id/coverage-snapshots", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      curriculumVersionId?: string;
      reviewPeriodId?: string;
      generatedBy?: string;
      metadata?: Record<string, unknown>;
    };
    if (body.generatedBy !== undefined && !isCoverageSnapshotGenerator(body.generatedBy)) {
      return c.json({ error: "unsupported coverage snapshot generator" }, 400);
    }

    const curriculumVersionId =
      body.curriculumVersionId?.trim() ||
      portfolio.currentCurriculumVersionId ||
      "curriculum_2026";
    const snapshot = createCoverageSnapshotRecord({
      portfolio,
      curriculumVersionId,
      reviewPeriodId: body.reviewPeriodId,
      activities: await repository.listActivities(portfolio.id),
      generatedBy: body.generatedBy,
      metadata: body.metadata,
    });

    return c.json({
      coverageSnapshot: await repository.saveCoverageSnapshot(snapshot),
    }, 201);
  });

  api.get("/portfolios/:id/case-log-safety-checks", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const checks = (
      await Promise.all(
        (await repository.listActivities(portfolio.id)).map((activity) =>
          repository.listCaseLogSafetyChecks(activity.id),
        ),
      )
    )
      .flat()
      .sort((left, right) => right.checkedAt.localeCompare(left.checkedAt));

    return c.json({ checks });
  });

  api.post("/portfolios/:id/activities", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      title?: string;
      summary?: string;
      activityType?: unknown;
      visibility?: unknown;
      activityTemplateVersionId?: unknown;
      folderId?: unknown;
      trainingStageId?: unknown;
      reviewPeriodId?: unknown;
      placementId?: unknown;
      occurredOn?: unknown;
      sourceType?: unknown;
      sourceSystem?: unknown;
      sourceReference?: unknown;
      context?: { date?: unknown; detail?: unknown };
      caseLog?: Record<string, unknown>;
      curriculumNodeId?: string;
    };

    if (!body.title) {
      return c.json({ error: "title is required" }, 400);
    }
    if (body.activityType !== undefined && !parseActivityType(body.activityType)) {
      return c.json({ error: "unsupported activity type" }, 400);
    }
    if (
      body.visibility !== undefined &&
      !parseActivityVisibility(body.visibility)
    ) {
      return c.json({ error: "unsupported activity visibility" }, 400);
    }

    const activityType = parseActivityType(body.activityType) ?? "case_log";
    const visibility = parseActivityVisibility(body.visibility);
    const activityTemplateVersionId =
      uploadString(body.activityTemplateVersionId) ??
      (await defaultActivityTemplateVersionId(activityType));
    const folderId =
      uploadString(body.folderId) ??
      (activityType === "case_log"
        ? (await repository.listPortfolioFolders(portfolio.id))[0]?.id
        : undefined);
    const trainingStageId =
      uploadString(body.trainingStageId) ??
      (activityType === "case_log"
        ? (await repository.listTrainingStages(portfolio.id))[0]?.id
        : undefined);
    const reviewPeriodId =
      uploadString(body.reviewPeriodId) ??
      (activityType === "case_log"
        ? (await repository.listReviewPeriods(portfolio.id))[0]?.id
        : undefined);
    const placementId =
      uploadString(body.placementId) ??
      (activityType === "case_log" ? runtimeStore.placements[0]?.id : undefined);
    const occurredOn =
      uploadIsoDate(body.occurredOn) ??
      uploadIsoDate(body.context?.date) ??
      uploadIsoDate(body.caseLog?.caseDate);

    const draft = createDraftActivity({
      tenantId: portfolio.tenantId,
      portfolio,
      activityTemplateVersionId,
      folderId,
      trainingStageId,
      reviewPeriodId,
      placementId,
      creatorUserId: portfolio.ownerUserId,
      activityType,
      title: body.title,
      occurredOn,
      summary: body.summary,
      visibility,
      sourceType: uploadString(body.sourceType),
      sourceSystem: uploadString(body.sourceSystem),
      sourceReference: uploadString(body.sourceReference),
      body: activityBody({
        activityType,
        summary: body.summary,
        context: body.context,
        caseLog: body.caseLog,
      })
    });
    const submitted = submitActivity(
      mapActivityToCurriculum(tagActivity(draft, activityType), body.curriculumNodeId ?? "hlo1")
    );

    const activity = await repository.saveActivity(submitted);

    return c.json({ activity }, 201);
  });

  api.post("/portfolios/:id/activities/:activityId/follow-ups", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const sourceActivity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!sourceActivity) {
      return c.json({ error: "activity not found" }, 404);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      title?: unknown;
      summary?: unknown;
      activityType?: unknown;
      visibility?: unknown;
      curriculumNodeId?: unknown;
    };
    if (body.activityType !== undefined && !parseActivityType(body.activityType)) {
      return c.json({ error: "unsupported follow-up activity type" }, 400);
    }
    if (
      body.visibility !== undefined &&
      !parseActivityVisibility(body.visibility)
    ) {
      return c.json({ error: "unsupported follow-up visibility" }, 400);
    }

    try {
      const followUp = createFollowUpActivity({
        tenantId: portfolio.tenantId,
        portfolio,
        sourceActivity,
        creatorUserId: portfolio.ownerUserId,
        title: typeof body.title === "string" ? body.title : undefined,
        summary: typeof body.summary === "string" ? body.summary : undefined,
        activityType: parseActivityType(body.activityType),
        visibility: parseActivityVisibility(body.visibility),
        curriculumNodeId:
          typeof body.curriculumNodeId === "string"
            ? body.curriculumNodeId
            : undefined,
      });
      const activity = await repository.saveActivity(followUp.activity);
      const link = await repository.saveActivityLink(followUp.link);

      return c.json({ activity, link }, 201);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "follow-up activity create failed",
        },
        400,
      );
    }
  });

  api.post("/portfolios/:id/activities/:activityId/supervisor-attestation", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }
    if (activity.activityType !== "case_log") {
      return c.json({ error: "supervisor attestation requires a case log" }, 400);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      attestedByUserId?: unknown;
      note?: unknown;
      attestedOn?: unknown;
    };
    const checkedByUserId =
      typeof body.attestedByUserId === "string" && body.attestedByUserId.trim()
        ? body.attestedByUserId.trim()
        : "supervisor_1";
    const attestedOn =
      typeof body.attestedOn === "string" && body.attestedOn.trim()
        ? body.attestedOn.trim().slice(0, 10)
        : new Date().toISOString().slice(0, 10);
    if (
      !canSupervisorAccessPortfolio({
        relationships: runtimeStore.supervisorRelationships,
        portfolio,
        supervisorUserId: checkedByUserId,
        onDate: attestedOn,
      })
    ) {
      return c.json({ error: "active supervisor relationship is required" }, 403);
    }

    const check = await repository.saveCaseLogSafetyCheck(
      createCaseLogSafetyCheck({
        caseLogActivityId: activity.id,
        checkType: "supervisor_attestation",
        result: "approved",
        findings: {
          note:
            typeof body.note === "string" && body.note.trim()
              ? body.note.trim()
              : "Case authenticity attested without patient identifiers.",
        },
        checkedByUserId,
      }),
    );

    return c.json({ check }, 201);
  });

  api.get("/portfolios/:id/activities/:activityId/comments", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }

    return c.json({
      comments: await repository.listActivityComments(activity.id),
    });
  });

  api.post("/portfolios/:id/activities/:activityId/comments", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      commentText?: unknown;
      visibility?: unknown;
    };
    if (typeof body.commentText !== "string" || !body.commentText.trim()) {
      return c.json({ error: "comment text is required" }, 400);
    }
    if (
      body.visibility !== undefined &&
      !parseActivityVisibility(body.visibility)
    ) {
      return c.json({ error: "unsupported activity comment visibility" }, 400);
    }

    const comment = await repository.saveActivityComment(
      createActivityComment({
        activityId: activity.id,
        authorUserId: portfolio.ownerUserId,
        commentText: body.commentText,
        visibility: parseActivityVisibility(body.visibility),
      }),
    );

    return c.json({ comment }, 201);
  });

  api.get("/portfolios/:id/activities/:activityId/revisions", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }

    return c.json({
      revisions: await repository.listActivityRevisions(activity.id),
    });
  });

  api.post(
    "/portfolios/:id/activities/:activityId/admin-correction",
    async (c) => {
      const portfolio = await repository.getPortfolio(c.req.param("id"));
      if (!portfolio) {
        return c.json({ error: "portfolio not found" }, 404);
      }

      const activity = (await repository.listActivities(portfolio.id)).find(
        (item) => item.id === c.req.param("activityId"),
      );
      if (!activity) {
        return c.json({ error: "activity not found" }, 404);
      }

      const body = (await c.req.json().catch(() => ({}))) as {
        title?: unknown;
        summary?: unknown;
        bodyPatch?: unknown;
        changeReason?: unknown;
      };
      const bodyPatch =
        body.bodyPatch &&
        typeof body.bodyPatch === "object" &&
        !Array.isArray(body.bodyPatch)
          ? (body.bodyPatch as Record<string, unknown>)
          : {};
      const corrected: Activity = {
        ...activity,
        title: uploadString(body.title) ?? activity.title,
        summary:
          typeof body.summary === "string" ? body.summary.trim() : activity.summary,
        body: { ...activity.body, ...bodyPatch },
      };
      const revisions = await repository.listActivityRevisions(activity.id);
      const revisionNumber =
        Math.max(0, ...revisions.map((revision) => revision.revisionNumber)) + 1;
      const revision = createActivityRevision({
        activityId: activity.id,
        revisionNumber,
        changedByUserId: "admin_1",
        changeType: "admin_correction",
        before: activityRevisionSnapshot(activity),
        after: activityRevisionSnapshot(corrected),
        changeReason:
          uploadString(body.changeReason) ?? "Runtime admin correction",
        metadata: { source: "activity_revision_admin" },
      });

      const savedActivity = await repository.saveActivity(corrected);
      const savedRevision = await repository.saveActivityRevision(revision);

      return c.json({ activity: savedActivity, revision: savedRevision }, 201);
    },
  );

  api.get(
    "/portfolios/:id/activities/:activityId/curriculum-mappings",
    async (c) => {
      const portfolio = await repository.getPortfolio(c.req.param("id"));
      if (!portfolio) {
        return c.json({ error: "portfolio not found" }, 404);
      }

      const activity = (await repository.listActivities(portfolio.id)).find(
        (item) => item.id === c.req.param("activityId"),
      );
      if (!activity) {
        return c.json({ error: "activity not found" }, 404);
      }

      return c.json({
        mappings: await repository.listActivityCurriculumMappings(activity.id),
      });
    },
  );

  api.post(
    "/portfolios/:id/activities/:activityId/curriculum-mappings",
    async (c) => {
      const portfolio = await repository.getPortfolio(c.req.param("id"));
      if (!portfolio) {
        return c.json({ error: "portfolio not found" }, 404);
      }

      const activity = (await repository.listActivities(portfolio.id)).find(
        (item) => item.id === c.req.param("activityId"),
      );
      if (!activity) {
        return c.json({ error: "activity not found" }, 404);
      }

      const body = (await c.req.json().catch(() => ({}))) as {
        curriculumNodeId?: unknown;
        curriculumVersionId?: unknown;
        mappingSource?: unknown;
        confidence?: unknown;
        status?: unknown;
        notes?: unknown;
      };
      if (
        typeof body.curriculumNodeId !== "string" ||
        !body.curriculumNodeId.trim()
      ) {
        return c.json({ error: "curriculum node id is required" }, 400);
      }
      if (
        body.mappingSource !== undefined &&
        !parseActivityCurriculumMappingSource(body.mappingSource)
      ) {
        return c.json({ error: "unsupported curriculum mapping source" }, 400);
      }
      if (
        body.status !== undefined &&
        !parseActivityCurriculumMappingStatus(body.status)
      ) {
        return c.json({ error: "unsupported curriculum mapping status" }, 400);
      }
      const confidence =
        typeof body.confidence === "number" ? body.confidence : undefined;
      if (
        body.confidence !== undefined &&
        (confidence === undefined ||
          !Number.isInteger(confidence) ||
          confidence < 0 ||
          confidence > 100)
      ) {
        return c.json({ error: "curriculum mapping confidence must be 0-100" }, 400);
      }

      try {
        const status =
          parseActivityCurriculumMappingStatus(body.status) ?? "accepted";
        const mapping = createActivityCurriculumMapping({
          activity,
          portfolio,
          curriculumNodeId: body.curriculumNodeId,
          curriculumVersionId: uploadString(body.curriculumVersionId),
          mappingSource: parseActivityCurriculumMappingSource(
            body.mappingSource,
          ),
          confidence,
          mappedByUserId: portfolio.ownerUserId,
          status,
          notes: uploadString(body.notes),
          metadata: { source: "activity_curriculum_mapping_admin" },
        });
        const mappedActivity =
          status === "rejected" || status === "retired"
            ? activity
            : mapActivityToCurriculum(activity, mapping.curriculumNodeId);

        const savedActivity = await repository.saveActivity(mappedActivity);
        const savedMapping =
          await repository.saveActivityCurriculumMapping(mapping);

        return c.json({ activity: savedActivity, mapping: savedMapping }, 201);
      } catch (error) {
        return c.json(
          {
            error:
              error instanceof Error
                ? error.message
                : "activity curriculum mapping failed",
          },
          400,
        );
      }
    },
  );

  api.get("/portfolios/:id/activities/:activityId/flags", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }

    return c.json({
      flags: await repository.listActivityFlags(activity.id),
    });
  });

  api.post("/portfolios/:id/activities/:activityId/flags", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      flagType?: unknown;
      severity?: unknown;
      sourceType?: unknown;
    };
    if (typeof body.flagType !== "string" || !body.flagType.trim()) {
      return c.json({ error: "flag type is required" }, 400);
    }
    if (
      body.severity !== undefined &&
      !parseActivityFlagSeverity(body.severity)
    ) {
      return c.json({ error: "unsupported activity flag severity" }, 400);
    }
    if (
      body.sourceType !== undefined &&
      !parseActivityFlagSourceType(body.sourceType)
    ) {
      return c.json({ error: "unsupported activity flag source type" }, 400);
    }

    const flag = await repository.saveActivityFlag(
      createActivityFlag({
        activityId: activity.id,
        flagType: body.flagType,
        severity: parseActivityFlagSeverity(body.severity),
        raisedByUserId: portfolio.ownerUserId,
        sourceType: parseActivityFlagSourceType(body.sourceType),
      }),
    );

    return c.json({ flag }, 201);
  });

  api.get("/portfolios/:id/activities/:activityId/links", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }

    return c.json({
      links: await repository.listActivityLinks(activity.id),
    });
  });

  api.post("/portfolios/:id/activities/:activityId/links", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activities = await repository.listActivities(portfolio.id);
    const sourceActivity = activities.find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!sourceActivity) {
      return c.json({ error: "activity not found" }, 404);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      targetActivityId?: unknown;
      linkType?: unknown;
    };
    if (typeof body.targetActivityId !== "string") {
      return c.json({ error: "target activity is required" }, 400);
    }
    if (!parseActivityLinkType(body.linkType)) {
      return c.json({ error: "unsupported activity link type" }, 400);
    }

    const targetActivity = activities.find(
      (item) => item.id === body.targetActivityId,
    );
    if (!targetActivity) {
      return c.json({ error: "target activity not found" }, 404);
    }

    let link;
    try {
      link = await repository.saveActivityLink(
        createActivityLink({
          sourceActivityId: sourceActivity.id,
          targetActivityId: targetActivity.id,
          linkType: parseActivityLinkType(body.linkType)!,
          createdByUserId: portfolio.ownerUserId,
        }),
      );
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : "link create failed" },
        400,
      );
    }

    return c.json({ link }, 201);
  });

  api.get("/portfolios/:id/tags", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    return c.json({ tags: await repository.listTags(portfolio.tenantId) });
  });

  api.get("/portfolios/:id/activities/:activityId/tags", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }

    const [tags, assignments] = await Promise.all([
      repository.listTags(portfolio.tenantId),
      repository.listActivityTagAssignments(activity.id),
    ]);

    return c.json({ tags, assignments });
  });

  api.post("/portfolios/:id/activities/:activityId/tags", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      tagName?: unknown;
      tagType?: unknown;
      colourKey?: unknown;
    };
    if (typeof body.tagName !== "string" || !body.tagName.trim()) {
      return c.json({ error: "activity tag name is required" }, 400);
    }
    if (body.tagType !== undefined && !parseActivityTagType(body.tagType)) {
      return c.json({ error: "unsupported activity tag type" }, 400);
    }

    try {
      const tagName = body.tagName.trim();
      const existingTag = (await repository.listTags(portfolio.tenantId)).find(
        (tag) => tag.name.toLowerCase() === tagName.toLowerCase(),
      );
      const tag =
        existingTag ??
        (await repository.saveTag(
          createActivityTag({
            tenantId: portfolio.tenantId,
            name: tagName,
            tagType: parseActivityTagType(body.tagType) ?? "personal",
            colourKey:
              typeof body.colourKey === "string" ? body.colourKey : undefined,
            createdByUserId: portfolio.ownerUserId,
          }),
        ));
      const tagged = assignActivityTag({
        activity,
        tag,
        taggedByUserId: portfolio.ownerUserId,
        sourceType: "user",
      });
      const assignment = await repository.saveActivityTagAssignment(
        tagged.assignment,
      );
      const savedActivity = await repository.saveActivity(tagged.activity);

      return c.json({ tag, assignment, activity: savedActivity }, 201);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error ? error.message : "activity tag create failed",
        },
        400,
      );
    }
  });

  api.get("/portfolios/:id/activities/:activityId/attachments", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }

    return c.json({
      attachments: await repository.listActivityAttachments(activity.id),
    });
  });

  api.post("/portfolios/:id/activities/:activityId/attachments", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const activity = (await repository.listActivities(portfolio.id)).find(
      (item) => item.id === c.req.param("activityId"),
    );
    if (!activity) {
      return c.json({ error: "activity not found" }, 404);
    }

    const body = await parseActivityAttachmentUploadBody(c);
    if (
      typeof body.originalFilename !== "string" ||
      !body.originalFilename.trim()
    ) {
      return c.json({ error: "attachment filename is required" }, 400);
    }
    if (
      body.attachmentType !== undefined &&
      !parseActivityAttachmentType(body.attachmentType)
    ) {
      return c.json({ error: "unsupported activity attachment type" }, 400);
    }
    if (
      body.storageProvider !== undefined &&
      !parseAttachmentStorageProvider(body.storageProvider)
    ) {
      return c.json({ error: "unsupported attachment storage provider" }, 400);
    }

    const storageProvider =
      parseAttachmentStorageProvider(body.storageProvider) ?? "runtime";
    const storageBucket =
      typeof body.storageBucket === "string" && body.storageBucket.trim()
        ? body.storageBucket.trim()
        : undefined;
    if (storageProvider !== "runtime" && !storageBucket) {
      return c.json({ error: "attachment storage bucket is required" }, 400);
    }

    let attachment;
    try {
      attachment = createActivityAttachment({
        activityId: activity.id,
        tenantId: portfolio.tenantId,
        uploadedByUserId: portfolio.ownerUserId,
        originalFilename: body.originalFilename,
        storageProvider,
        storageBucket,
        mimeType: typeof body.mimeType === "string" ? body.mimeType : undefined,
        sizeBytes:
          typeof body.sizeBytes === "number" && Number.isFinite(body.sizeBytes)
            ? body.sizeBytes
            : undefined,
        sha256Hash:
          typeof body.sha256Hash === "string" ? body.sha256Hash : undefined,
        attachmentType: parseActivityAttachmentType(body.attachmentType) ?? "upload",
        caption: typeof body.caption === "string" ? body.caption : undefined,
      });

      const content =
        body.contentFile
          ? createRuntimeFileContentFromBytes({
              fileId: attachment.fileId,
              activityId: activity.id,
              originalFilename: attachment.file.originalFilename,
              storageProvider: attachment.file.storageProvider,
              storageBucket: attachment.file.storageBucket,
              storageKey: attachment.file.storageKey,
              mimeType: attachment.file.mimeType,
              contentBytes: await body.contentFile.arrayBuffer(),
            })
          : typeof body.contentText === "string"
          ? createRuntimeFileContent({
              fileId: attachment.fileId,
              activityId: activity.id,
              originalFilename: attachment.file.originalFilename,
              storageProvider: attachment.file.storageProvider,
              storageBucket: attachment.file.storageBucket,
              storageKey: attachment.file.storageKey,
              mimeType: attachment.file.mimeType,
              contentText: body.contentText,
            })
          : undefined;
      if (content) {
        attachment = {
          ...attachment,
          file: {
            ...attachment.file,
            sizeBytes: content.sizeBytes,
            sha256Hash: content.sha256Hash,
          },
        };
      }

      attachment = await repository.saveActivityAttachment(attachment);
      if (content) await repository.saveFileContent(content);
      await repository.saveActivity(attachFileMetadata(activity, attachment.file));
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "attachment metadata create failed",
        },
        400,
      );
    }

    return c.json({ attachment }, 201);
  });

  api.post("/portfolios/:id/certificates/upload", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) {
      return c.json({ error: "portfolio not found" }, 404);
    }

    const body = await parseActivityAttachmentUploadBody(c);
    const certificateName = uploadString(body.certificateName) ?? "Basic Life Support";
    const provider = uploadString(body.provider) ?? "NHS Resuscitation Council";
    const issuedOn = uploadIsoDate(body.issuedOn) ?? "2026-01-15";
    const expiresOn = uploadIsoDate(body.expiresOn) ?? "2027-01-15";
    const originalFilename =
      uploadString(body.originalFilename) ??
      body.contentFile?.name ??
      `${certificateName.toLowerCase().replaceAll(" ", "-")}.pdf`;

    if (!body.contentFile && typeof body.contentText !== "string") {
      return c.json({ error: "certificate file content is required" }, 400);
    }
    if (
      body.storageProvider !== undefined &&
      !parseAttachmentStorageProvider(body.storageProvider)
    ) {
      return c.json({ error: "unsupported attachment storage provider" }, 400);
    }

    const storageProvider =
      parseAttachmentStorageProvider(body.storageProvider) ?? "runtime";
    const storageBucket =
      typeof body.storageBucket === "string" && body.storageBucket.trim()
        ? body.storageBucket.trim()
        : undefined;
    if (storageProvider !== "runtime" && !storageBucket) {
      return c.json({ error: "attachment storage bucket is required" }, 400);
    }

    try {
      const activity = await repository.saveActivity(
        mapActivityToCurriculum(
          tagActivity(
            submitActivity(
              createDraftActivity({
                tenantId: portfolio.tenantId,
                portfolio,
                creatorUserId: portfolio.ownerUserId,
                activityType: "certificate",
                title: `${certificateName} certificate`,
                summary: `${provider} certificate uploaded for mandatory evidence.`,
                visibility: "supervisor_visible",
                body: {
                  certificateDate: issuedOn,
                  certificateProvider: provider,
                  certificateName,
                  expiresOn,
                },
              }),
            ),
            "certificate",
          ),
          "hlo1",
        ),
      );

      let attachment = createActivityAttachment({
        activityId: activity.id,
        tenantId: portfolio.tenantId,
        uploadedByUserId: portfolio.ownerUserId,
        originalFilename,
        storageProvider,
        storageBucket,
        mimeType:
          typeof body.mimeType === "string"
            ? body.mimeType
            : body.contentFile?.type || "application/pdf",
        attachmentType: "certificate",
        caption: `${certificateName} certificate upload`,
      });
      const content = await createAttachmentContentFromUpload({
        body,
        fileId: attachment.fileId,
        activityId: activity.id,
        originalFilename: attachment.file.originalFilename,
        storageProvider: attachment.file.storageProvider,
        storageBucket: attachment.file.storageBucket,
        storageKey: attachment.file.storageKey,
        mimeType: attachment.file.mimeType,
      });
      if (!content) {
        return c.json({ error: "certificate file content is required" }, 400);
      }

      attachment = {
        ...attachment,
        file: {
          ...attachment.file,
          sizeBytes: content.sizeBytes,
          sha256Hash: content.sha256Hash,
        },
      };
      attachment = await repository.saveActivityAttachment(attachment);
      await repository.saveFileContent(content);
      const linkedActivity = await repository.saveActivity(
        attachFileMetadata(activity, attachment.file),
      );
      const certificate = createUploadedCertificateEvidence({
        tenantId: portfolio.tenantId,
        portfolioId: portfolio.id,
        activityId: linkedActivity.id,
        certificateName,
        provider,
        issuedOn,
        expiresOn,
        verificationStatus: "verified",
        verifiedByUserId: portfolio.ownerUserId,
      });
      await complianceRepo.saveMandatoryEvidence(certificate);
      const passport = await complianceRepo.getCompliancePassport({
        portfolioId: portfolio.id,
        tenantId: portfolio.tenantId,
      });

      return c.json(
        {
          activity: linkedActivity,
          attachment,
          mandatoryEvidenceItem: certificate.mandatoryEvidenceItem,
          certificationRecord: certificate.certificationRecord,
          passport,
        },
        201,
      );
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "certificate upload failed",
        },
        400,
      );
    }
  });

  api.get(
    "/portfolios/:id/activities/:activityId/attachments/:attachmentId/download",
    async (c) => {
      const portfolio = await repository.getPortfolio(c.req.param("id"));
      if (!portfolio) {
        return c.json({ error: "portfolio not found" }, 404);
      }

      const activity = (await repository.listActivities(portfolio.id)).find(
        (item) => item.id === c.req.param("activityId"),
      );
      if (!activity) {
        return c.json({ error: "activity not found" }, 404);
      }

      const attachment = (
        await repository.listActivityAttachments(activity.id)
      ).find((item) => item.id === c.req.param("attachmentId"));
      if (!attachment) {
        return c.json({ error: "attachment not found" }, 404);
      }

      const downloadDecision = getActivityAttachmentDownloadDecision(attachment);
      if (!downloadDecision.allowed) {
        return c.json(
          { error: downloadDecision.reason ?? "attachment download blocked" },
          409,
        );
      }

      const content = await repository.getFileContent(attachment.fileId);
      if (!content) {
        return c.json({ error: "attachment content not found" }, 404);
      }

      return new Response(runtimeFileContentBytes(content), {
        headers: {
          "content-type": attachment.file.mimeType,
          "content-length": String(content.sizeBytes),
          "content-disposition": `attachment; filename="${attachment.file.originalFilename.replaceAll('"', "")}"`,
          "x-content-sha256": content.sha256Hash,
        },
      });
    },
  );

  api.post(
    "/portfolios/:id/activities/:activityId/attachments/:attachmentId/signed-download-url",
    async (c) => {
      const portfolio = await repository.getPortfolio(c.req.param("id"));
      if (!portfolio) {
        return c.json({ error: "portfolio not found" }, 404);
      }

      const activity = (await repository.listActivities(portfolio.id)).find(
        (item) => item.id === c.req.param("activityId"),
      );
      if (!activity) {
        return c.json({ error: "activity not found" }, 404);
      }

      const attachment = (
        await repository.listActivityAttachments(activity.id)
      ).find((item) => item.id === c.req.param("attachmentId"));
      if (!attachment) {
        return c.json({ error: "attachment not found" }, 404);
      }

      const downloadDecision = getActivityAttachmentDownloadDecision(attachment);
      if (!downloadDecision.allowed) {
        return c.json(
          { error: downloadDecision.reason ?? "attachment download blocked" },
          409,
        );
      }

      const content = await repository.getFileContent(attachment.fileId);
      if (!content) {
        return c.json({ error: "attachment content not found" }, 404);
      }

      const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
      const token = createActivityAttachmentDownloadToken({
        portfolioId: portfolio.id,
        activityId: activity.id,
        attachmentId: attachment.id,
        expiresAt,
        secret: attachmentDownloadSigningSecret,
      });
      const signedUrl =
        `/api/v1/portfolios/${encodeURIComponent(c.req.param("id"))}` +
        `/activities/${encodeURIComponent(activity.id)}` +
        `/attachments/${encodeURIComponent(attachment.id)}` +
        `/signed-download?expiresAt=${encodeURIComponent(expiresAt)}` +
        `&token=${encodeURIComponent(token)}`;

      return c.json({ signedUrl, expiresAt });
    },
  );

  api.get(
    "/portfolios/:id/activities/:activityId/attachments/:attachmentId/signed-download",
    async (c) => {
      const portfolio = await repository.getPortfolio(c.req.param("id"));
      if (!portfolio) {
        return c.json({ error: "portfolio not found" }, 404);
      }

      const activity = (await repository.listActivities(portfolio.id)).find(
        (item) => item.id === c.req.param("activityId"),
      );
      if (!activity) {
        return c.json({ error: "activity not found" }, 404);
      }

      const attachment = (
        await repository.listActivityAttachments(activity.id)
      ).find((item) => item.id === c.req.param("attachmentId"));
      if (!attachment) {
        return c.json({ error: "attachment not found" }, 404);
      }

      const expiresAt = c.req.query("expiresAt");
      const token = c.req.query("token");
      if (
        !expiresAt ||
        !token ||
        !verifyActivityAttachmentDownloadToken({
          portfolioId: portfolio.id,
          activityId: activity.id,
          attachmentId: attachment.id,
          expiresAt,
          token,
          secret: attachmentDownloadSigningSecret,
        })
      ) {
        return c.json({ error: "signed attachment download URL is invalid or expired" }, 403);
      }

      const downloadDecision = getActivityAttachmentDownloadDecision(attachment);
      if (!downloadDecision.allowed) {
        return c.json(
          { error: downloadDecision.reason ?? "attachment download blocked" },
          409,
        );
      }

      const content = await repository.getFileContent(attachment.fileId);
      if (!content) {
        return c.json({ error: "attachment content not found" }, 404);
      }

      return new Response(runtimeFileContentBytes(content), {
        headers: {
          "content-type": attachment.file.mimeType,
          "content-length": String(content.sizeBytes),
          "content-disposition": `attachment; filename="${attachment.file.originalFilename.replaceAll('"', "")}"`,
          "x-content-sha256": content.sha256Hash,
          "x-signed-download": "true",
        },
      });
    },
  );

  api.post(
    "/portfolios/:id/activities/:activityId/attachments/:attachmentId/virus-scan",
    async (c) => {
      const portfolio = await repository.getPortfolio(c.req.param("id"));
      if (!portfolio) {
        return c.json({ error: "portfolio not found" }, 404);
      }

      const activity = (await repository.listActivities(portfolio.id)).find(
        (item) => item.id === c.req.param("activityId"),
      );
      if (!activity) {
        return c.json({ error: "activity not found" }, 404);
      }

      const attachment = (
        await repository.listActivityAttachments(activity.id)
      ).find((item) => item.id === c.req.param("attachmentId"));
      if (!attachment) {
        return c.json({ error: "attachment not found" }, 404);
      }

      const content = await repository.getFileContent(attachment.fileId);
      const scanned = scanActivityAttachment(attachment, {
        contentText: content
          ? runtimeFileContentBytes(content).toString("utf8")
          : undefined,
      });
      const saved = await repository.saveActivityAttachment(scanned);

      return c.json({ attachment: saved });
    },
  );

  api.post(
    "/portfolios/:id/activities/:activityId/attachments/:attachmentId/redaction-review",
    async (c) => {
      const portfolio = await repository.getPortfolio(c.req.param("id"));
      if (!portfolio) {
        return c.json({ error: "portfolio not found" }, 404);
      }

      const activity = (await repository.listActivities(portfolio.id)).find(
        (item) => item.id === c.req.param("activityId"),
      );
      if (!activity) {
        return c.json({ error: "activity not found" }, 404);
      }

      const attachment = (
        await repository.listActivityAttachments(activity.id)
      ).find((item) => item.id === c.req.param("attachmentId"));
      if (!attachment) {
        return c.json({ error: "attachment not found" }, 404);
      }

      const body = (await c.req.json().catch(() => ({}))) as {
        redactionStatus?: unknown;
      };
      const redactionStatus = parseActivityAttachmentReviewStatus(
        body.redactionStatus,
      );
      if (!redactionStatus) {
        return c.json(
          { error: "unsupported activity attachment redaction status" },
          400,
        );
      }

      const reviewed = reviewActivityAttachmentRedaction(attachment, {
        redactionStatus,
      });
      const saved = await repository.saveActivityAttachment(reviewed);

      return c.json({ attachment: saved });
    },
  );

  api.get("/portfolios/:id/pdp", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const items = await repository.listPdpItems(portfolio.id);
    const curriculumMappings = (
      await Promise.all(
        items.map((item) => repository.listPdpCurriculumMappings(item.id)),
      )
    ).flat();
    const evidenceLinks = (
      await Promise.all(
        items.map((item) => repository.listPdpEvidenceLinks(item.id)),
      )
    ).flat();
    const actions = (await Promise.all(items.map((item) => repository.listPdpActions(item.id)))).flat();
    const reviews = (await Promise.all(items.map((item) => repository.listPdpReviews(item.id)))).flat();

    return c.json({ items, curriculumMappings, evidenceLinks, actions, reviews });
  });

  api.get("/portfolios/:id/pdp/review-summary", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const items = await repository.listPdpItems(portfolio.id);
    const actions = (await Promise.all(items.map((item) => repository.listPdpActions(item.id)))).flat();
    const reviews = (await Promise.all(items.map((item) => repository.listPdpReviews(item.id)))).flat();

    return c.json({
      summary: createPdpReviewSummary({ items, actions, reviews }),
    });
  });

  api.post("/portfolios/:id/pdp", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const body = (await c.req.json().catch(() => ({}))) as {
      title?: string;
      learningNeed?: string;
      objective?: string;
      actionPlan?: string;
      successCriteria?: string;
      targetDate?: string;
      priority?: unknown;
      placementId?: string;
      reviewPeriodId?: string;
      curriculumNodeIds?: unknown;
    };
    if (!body.title?.trim() || !body.objective?.trim()) {
      return c.json({ error: "title and objective are required" }, 400);
    }
    if (body.priority !== undefined && !isPdpPriority(body.priority)) {
      return c.json({ error: "valid priority is required" }, 400);
    }
    const placementId = body.placementId?.trim() || undefined;
    if (placementId && !pdpPlacementExists(portfolio.id, placementId)) {
      return c.json({ error: "valid placement is required" }, 400);
    }
    const reviewPeriodId = body.reviewPeriodId?.trim() || undefined;
    if (
      reviewPeriodId &&
      !(await repository
        .listReviewPeriods(portfolio.id)
        .then((periods) => periods.some((period) => period.id === reviewPeriodId)))
    ) {
      return c.json({ error: "valid review period is required" }, 400);
    }

    const item = await repository.savePdpItem(
      createPdpItem({
        portfolioId: portfolio.id,
        placementId,
        reviewPeriodId,
        title: body.title.trim(),
        learningNeed: body.learningNeed,
        objective: body.objective.trim(),
        actionPlan: body.actionPlan,
        successCriteria: body.successCriteria,
        targetDate: body.targetDate,
        priority: isPdpPriority(body.priority) ? body.priority : undefined,
        createdByUserId: portfolio.ownerUserId,
        curriculumNodeIds: Array.isArray(body.curriculumNodeIds)
          ? body.curriculumNodeIds.filter(
              (nodeId): nodeId is string => typeof nodeId === "string",
            )
          : [],
      }),
    );

    return c.json({ item }, 201);
  });

  api.post("/portfolios/:id/pdp/:pdpItemId/link-activity", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const body = (await c.req.json().catch(() => ({}))) as {
      activityId?: string;
      linkReason?: string;
      linkedByUserId?: string;
    };
    const [item, activity] = await Promise.all([
      repository
        .listPdpItems(portfolio.id)
        .then((items) =>
          items.find((current) => current.id === c.req.param("pdpItemId")),
        ),
      body.activityId
        ? repository
            .listActivities(portfolio.id)
            .then((items) =>
              items.find((current) => current.id === body.activityId),
            )
        : undefined,
    ]);
    if (!item || !activity) {
      return c.json({ error: "pdp item or activity not found" }, 404);
    }

    const linkedItem = await repository.savePdpItem(
      linkPdpItemToActivity(item, activity),
    );
    const link = await repository.savePdpEvidenceLink(
      createPdpEvidenceLink({
        pdpItem: item,
        activity,
        linkReason: body.linkReason,
        linkedByUserId: body.linkedByUserId ?? portfolio.ownerUserId,
      }),
    );

    return c.json({ item: linkedItem, link });
  });

  api.get("/portfolios/:id/pdp/:pdpItemId/curriculum-mappings", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const item = (await repository.listPdpItems(portfolio.id)).find(
      (current) => current.id === c.req.param("pdpItemId"),
    );
    if (!item) return c.json({ error: "pdp item not found" }, 404);

    return c.json({
      mappings: await repository.listPdpCurriculumMappings(item.id),
    });
  });

  api.post("/portfolios/:id/pdp/:pdpItemId/curriculum-mappings", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const item = (await repository.listPdpItems(portfolio.id)).find(
      (current) => current.id === c.req.param("pdpItemId"),
    );
    if (!item) return c.json({ error: "pdp item not found" }, 404);

    const body = (await c.req.json().catch(() => ({}))) as {
      curriculumNodeId?: unknown;
      status?: unknown;
    };
    if (
      typeof body.curriculumNodeId !== "string" ||
      !body.curriculumNodeId.trim()
    ) {
      return c.json({ error: "curriculum node id is required" }, 400);
    }
    if (
      body.status !== undefined &&
      !isPdpCurriculumMappingStatus(body.status)
    ) {
      return c.json({ error: "valid PDP curriculum mapping status is required" }, 400);
    }

    const status = isPdpCurriculumMappingStatus(body.status)
      ? body.status
      : "accepted";
    const mapping = createPdpCurriculumMapping({
      pdpItem: item,
      curriculumNodeId: body.curriculumNodeId,
      mappedByUserId: portfolio.ownerUserId,
      status,
      metadata: { source: "pdp_curriculum_mapping_admin" },
    });
    const mappedItem =
      status === "rejected" || status === "retired"
        ? item
        : {
            ...item,
            curriculumNodeIds: [
              ...new Set([...item.curriculumNodeIds, mapping.curriculumNodeId]),
            ],
          };

    const [savedItem, savedMapping] = await Promise.all([
      repository.savePdpItem(mappedItem),
      repository.savePdpCurriculumMapping(mapping),
    ]);

    return c.json({ item: savedItem, mapping: savedMapping }, 201);
  });

  api.patch("/portfolios/:id/pdp/:pdpItemId/status", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const body = (await c.req.json().catch(() => ({}))) as {
      status?: string;
    };
    if (!isPdpStatus(body.status)) {
      return c.json({ error: "valid status is required" }, 400);
    }

    const item = (await repository.listPdpItems(portfolio.id)).find(
      (current) => current.id === c.req.param("pdpItemId"),
    );
    if (!item) return c.json({ error: "pdp item not found" }, 404);

    return c.json({
      item: await repository.savePdpItem(
        updatePdpItemStatus(item, body.status),
      ),
    });
  });

  api.post("/portfolios/:id/pdp/reviews", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const body = (await c.req.json().catch(() => ({}))) as {
      comment?: string;
      outcome?: string;
    };
    if (!body.comment?.trim() || !isPdpReviewOutcome(body.outcome)) {
      return c.json({ error: "comment and valid outcome are required" }, 400);
    }

    const item = (await repository.listPdpItems(portfolio.id))[0];
    if (!item) return c.json({ error: "pdp item not found" }, 404);

    return c.json({
      review: await repository.savePdpReview(
        createPdpReview({
          pdpItemId: item.id,
          reviewerUserId: "supervisor_1",
          comment: body.comment,
          outcome: body.outcome,
        }),
      ),
    }, 201);
  });

  api.post("/portfolios/:id/pdp/actions", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const body = (await c.req.json().catch(() => ({}))) as {
      title?: string;
      description?: string;
      dueDate?: unknown;
      assignedToUserId?: string;
    };
    if (!body.title?.trim()) return c.json({ error: "title is required" }, 400);
    const dueDate =
      body.dueDate === undefined ? undefined : uploadIsoDate(body.dueDate);
    if (body.dueDate !== undefined && !dueDate) {
      return c.json({ error: "valid due date is required" }, 400);
    }

    const item = (await repository.listPdpItems(portfolio.id))[0];
    if (!item) return c.json({ error: "pdp item not found" }, 404);

    return c.json({
      action: await repository.savePdpAction(
        createPdpAction({
          pdpItemId: item.id,
          title: body.title,
          description: body.description,
          dueDate,
          assignedToUserId: body.assignedToUserId ?? portfolio.ownerUserId,
        }),
      ),
    }, 201);
  });

  api.patch("/portfolios/:id/pdp/actions/:actionId/complete", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const items = await repository.listPdpItems(portfolio.id);
    const actions = (await Promise.all(items.map((item) => repository.listPdpActions(item.id)))).flat();
    const action = actions.find((current) => current.id === c.req.param("actionId"));
    if (!action) return c.json({ error: "pdp action not found" }, 404);

    return c.json({
      action: await repository.savePdpAction(completePdpAction(action)),
    });
  });

  api.post("/portfolios/:id/pdp/actions/task", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const items = await repository.listPdpItems(portfolio.id);
    const actions = (await Promise.all(items.map((item) => repository.listPdpActions(item.id)))).flat();
    const action = actions.find((current) => current.status === "open");
    if (!action) return c.json({ error: "open pdp action not found" }, 404);

    const tasks = (await taskRepo.listForPortfolio(portfolio.id)) ?? [];
    const existing = tasks.find(
      (task) => task.resourceType === "pdp_action" && task.resourceId === action.id,
    );
    if (existing) return c.json({ task: existing });

    const task = createWorkflowTask({
      tenantId: portfolio.tenantId,
      portfolioId: portfolio.id,
      assignedToUserId: action.assignedToUserId ?? portfolio.ownerUserId,
      createdByUserId: portfolio.ownerUserId,
      taskType: "review_pdp",
      title: action.title,
      description: action.description,
      resourceType: "pdp_action",
      resourceId: action.id,
    });
    await taskRepo.saveMany([task]);

    return c.json({ task }, 201);
  });

  api.post("/portfolios/:id/pdp/actions/notification", async (c) => {
    const portfolio = await repository.getPortfolio(c.req.param("id"));
    if (!portfolio) return c.json({ error: "portfolio not found" }, 404);

    const items = await repository.listPdpItems(portfolio.id);
    const actions = (await Promise.all(items.map((item) => repository.listPdpActions(item.id)))).flat();
    const action = actions.find((current) => current.status === "open");
    if (!action) return c.json({ error: "open pdp action not found" }, 404);

    const notifications = (await notificationRepo.listForUser(portfolio.ownerUserId)) ?? [];
    const existing = notifications.find(
      (notification) =>
        notification.resourceType === "pdp_action" &&
        notification.resourceId === action.id &&
        notification.notificationType === "pdp.action",
    );
    if (existing) return c.json({ notification: existing });

    const notification = createInAppNotification({
      tenantId: portfolio.tenantId,
      userId: portfolio.ownerUserId,
      notificationType: "pdp.action",
      title: action.title,
      body: action.description,
      resourceType: "pdp_action",
      resourceId: action.id,
    });
    await notificationRepo.saveMany([notification]);

    return c.json({ notification }, 201);
  });
}

function isPdpStatus(value: unknown): value is "planned" | "in_progress" | "achieved" | "deferred" | "cancelled" {
  return (
    value === "planned" ||
    value === "in_progress" ||
    value === "achieved" ||
    value === "deferred" ||
    value === "cancelled"
  );
}

function isPdpPriority(value: unknown): value is "low" | "normal" | "high" {
  return value === "low" || value === "normal" || value === "high";
}

function pdpPlacementExists(portfolioId: string, placementId: string) {
  return runtimeStore.placements.some(
    (placement) =>
      placement.id === placementId &&
      placement.portfolioId === portfolioId &&
      placement.status !== "archived",
  );
}

function isPdpCurriculumMappingStatus(
  value: unknown,
): value is "suggested" | "accepted" | "rejected" | "verified" | "retired" {
  return (
    value === "suggested" ||
    value === "accepted" ||
    value === "rejected" ||
    value === "verified" ||
    value === "retired"
  );
}

function isCoverageSnapshotGenerator(value: unknown): value is "rule_engine" | "admin" | "ai" {
  return value === "rule_engine" || value === "admin" || value === "ai";
}

function isPdpReviewOutcome(value: unknown): value is "continue" | "achieved" | "revise" | "defer" {
  return value === "continue" || value === "achieved" || value === "revise" || value === "defer";
}
