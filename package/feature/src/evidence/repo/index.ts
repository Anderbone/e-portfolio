import { createPool } from "@eportfolio/db";
import {
  createConfiguredObjectStorage,
  type ObjectStorageClient,
  type RuntimeFileContent
} from "../../shared/storage/index.js";
import type {
  Activity,
  ActivityAttachment,
  ActivityComment,
  ActivityCurriculumMapping,
  ActivityFlag,
  ActivityLink,
  ActivityRevision,
  ActivityTag,
  ActivityTagAssignment,
  ActivityTemplate,
  ActivityTemplateVersion,
  ActivityTemplateVisibilityRule,
  ActivityRedactionStatus,
  CareerEntry,
  CaseLogSafetyCheck,
  CoverageSnapshotRecord,
  PdpAction,
  PdpCurriculumMapping,
  PdpEvidenceLink,
  PdpItem,
  PdpReview,
  Portfolio,
  PortfolioFolder,
  PortfolioSettings,
  PortfolioType,
  PortfolioTypeVersion,
  ReviewPeriod,
  TrainingStage
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[]
  ): Promise<{ rows: T[] }>;
  end(): Promise<void>;
};

export type EvidenceRepository = {
  listPortfolios(): Promise<Portfolio[]>;
  getPortfolio(id: string): Promise<Portfolio | undefined>;
  listPortfolioTypes(tenantId: string): Promise<PortfolioType[]>;
  savePortfolioType(portfolioType: PortfolioType): Promise<PortfolioType>;
  listPortfolioTypeVersions(portfolioTypeId: string): Promise<PortfolioTypeVersion[]>;
  savePortfolioTypeVersion(
    version: PortfolioTypeVersion
  ): Promise<PortfolioTypeVersion>;
  listActivityTemplates(tenantId: string): Promise<ActivityTemplate[]>;
  saveActivityTemplate(template: ActivityTemplate): Promise<ActivityTemplate>;
  listActivityTemplateVersions(
    activityTemplateId: string
  ): Promise<ActivityTemplateVersion[]>;
  saveActivityTemplateVersion(
    version: ActivityTemplateVersion
  ): Promise<ActivityTemplateVersion>;
  listActivityTemplateVisibilityRules(
    activityTemplateVersionId: string
  ): Promise<ActivityTemplateVisibilityRule[]>;
  saveActivityTemplateVisibilityRule(
    rule: ActivityTemplateVisibilityRule
  ): Promise<ActivityTemplateVisibilityRule>;
  getPortfolioSettings(portfolioId: string): Promise<PortfolioSettings | undefined>;
  savePortfolioSettings(settings: PortfolioSettings): Promise<PortfolioSettings>;
  listActivities(portfolioId: string): Promise<Activity[]>;
  saveActivity(activity: Activity): Promise<Activity>;
  listTrainingStages(portfolioId: string): Promise<TrainingStage[]>;
  saveTrainingStage(stage: TrainingStage): Promise<TrainingStage>;
  listPortfolioFolders(portfolioId: string): Promise<PortfolioFolder[]>;
  savePortfolioFolder(folder: PortfolioFolder): Promise<PortfolioFolder>;
  listReviewPeriods(portfolioId: string): Promise<ReviewPeriod[]>;
  saveReviewPeriod(period: ReviewPeriod): Promise<ReviewPeriod>;
  listCareerEntries(portfolioId: string): Promise<CareerEntry[]>;
  saveCareerEntry(entry: CareerEntry): Promise<CareerEntry>;
  listActivityAttachments(activityId: string): Promise<ActivityAttachment[]>;
  saveActivityAttachment(attachment: ActivityAttachment): Promise<ActivityAttachment>;
  getFileContent(fileId: string): Promise<RuntimeFileContent | undefined>;
  saveFileContent(content: RuntimeFileContent): Promise<RuntimeFileContent>;
  listActivityComments(activityId: string): Promise<ActivityComment[]>;
  saveActivityComment(comment: ActivityComment): Promise<ActivityComment>;
  listActivityRevisions(activityId: string): Promise<ActivityRevision[]>;
  saveActivityRevision(revision: ActivityRevision): Promise<ActivityRevision>;
  listActivityCurriculumMappings(activityId: string): Promise<ActivityCurriculumMapping[]>;
  saveActivityCurriculumMapping(
    mapping: ActivityCurriculumMapping
  ): Promise<ActivityCurriculumMapping>;
  listActivityFlags(activityId: string): Promise<ActivityFlag[]>;
  saveActivityFlag(flag: ActivityFlag): Promise<ActivityFlag>;
  listActivityLinks(activityId: string): Promise<ActivityLink[]>;
  saveActivityLink(link: ActivityLink): Promise<ActivityLink>;
  listTags(tenantId: string): Promise<ActivityTag[]>;
  saveTag(tag: ActivityTag): Promise<ActivityTag>;
  listActivityTagAssignments(activityId: string): Promise<ActivityTagAssignment[]>;
  saveActivityTagAssignment(assignment: ActivityTagAssignment): Promise<ActivityTagAssignment>;
  listCaseLogSafetyChecks(caseLogActivityId: string): Promise<CaseLogSafetyCheck[]>;
  saveCaseLogSafetyCheck(check: CaseLogSafetyCheck): Promise<CaseLogSafetyCheck>;
  updateActivityRedactionStatus(
    activityId: string,
    redactionStatus: ActivityRedactionStatus
  ): Promise<Activity | undefined>;
  listPdpItems(portfolioId: string): Promise<PdpItem[]>;
  savePdpItem(item: PdpItem): Promise<PdpItem>;
  listPdpEvidenceLinks(pdpItemId: string): Promise<PdpEvidenceLink[]>;
  savePdpEvidenceLink(link: PdpEvidenceLink): Promise<PdpEvidenceLink>;
  listPdpCurriculumMappings(pdpItemId: string): Promise<PdpCurriculumMapping[]>;
  savePdpCurriculumMapping(
    mapping: PdpCurriculumMapping
  ): Promise<PdpCurriculumMapping>;
  listCoverageSnapshots(portfolioId: string): Promise<CoverageSnapshotRecord[]>;
  saveCoverageSnapshot(
    snapshot: CoverageSnapshotRecord
  ): Promise<CoverageSnapshotRecord>;
  listPdpActions(pdpItemId: string): Promise<PdpAction[]>;
  savePdpAction(action: PdpAction): Promise<PdpAction>;
  listPdpReviews(pdpItemId: string): Promise<PdpReview[]>;
  savePdpReview(review: PdpReview): Promise<PdpReview>;
  close(): Promise<void>;
};

export function createEvidenceRepository(input: {
  fallback: {
    portfolio: Portfolio;
    activities: Activity[];
    activityAttachments?: ActivityAttachment[];
    fileContents?: RuntimeFileContent[];
    activityComments?: ActivityComment[];
    activityRevisions?: ActivityRevision[];
    activityCurriculumMappings?: ActivityCurriculumMapping[];
    activityFlags?: ActivityFlag[];
    activityLinks?: ActivityLink[];
    tags?: ActivityTag[];
    activityTagAssignments?: ActivityTagAssignment[];
    caseLogSafetyChecks?: CaseLogSafetyCheck[];
    pdpItems?: PdpItem[];
    pdpEvidenceLinks?: PdpEvidenceLink[];
    pdpCurriculumMappings?: PdpCurriculumMapping[];
    coverageSnapshots?: CoverageSnapshotRecord[];
    pdpActions?: PdpAction[];
    pdpReviews?: PdpReview[];
    careerEntries?: CareerEntry[];
    trainingStages?: TrainingStage[];
    portfolioFolders?: PortfolioFolder[];
    reviewPeriods?: ReviewPeriod[];
    portfolioSettings?: PortfolioSettings[];
    portfolioTypes?: PortfolioType[];
    portfolioTypeVersions?: PortfolioTypeVersion[];
    activityTemplates?: ActivityTemplate[];
    activityTemplateVersions?: ActivityTemplateVersion[];
    activityTemplateVisibilityRules?: ActivityTemplateVisibilityRule[];
  };
  databaseUrl?: string;
  objectStorage?: ObjectStorageClient;
}): EvidenceRepository {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const objectStorage = input.objectStorage ?? createConfiguredObjectStorage();

  if (!databaseUrl) {
    return createMemoryEvidenceRepository(input.fallback, objectStorage);
  }

  try {
    const pool = createPool({ connectionString: databaseUrl });
    return createPostgresEvidenceRepository(pool, input.fallback, objectStorage);
  } catch {
    return createMemoryEvidenceRepository(input.fallback, objectStorage);
  }
}

function createMemoryEvidenceRepository(fallback: {
  portfolio: Portfolio;
  activities: Activity[];
  activityAttachments?: ActivityAttachment[];
  fileContents?: RuntimeFileContent[];
  activityComments?: ActivityComment[];
  activityRevisions?: ActivityRevision[];
  activityCurriculumMappings?: ActivityCurriculumMapping[];
  activityFlags?: ActivityFlag[];
  activityLinks?: ActivityLink[];
  tags?: ActivityTag[];
  activityTagAssignments?: ActivityTagAssignment[];
  caseLogSafetyChecks?: CaseLogSafetyCheck[];
  pdpItems?: PdpItem[];
  pdpEvidenceLinks?: PdpEvidenceLink[];
  pdpCurriculumMappings?: PdpCurriculumMapping[];
  coverageSnapshots?: CoverageSnapshotRecord[];
  pdpActions?: PdpAction[];
  pdpReviews?: PdpReview[];
  careerEntries?: CareerEntry[];
  trainingStages?: TrainingStage[];
  portfolioFolders?: PortfolioFolder[];
  reviewPeriods?: ReviewPeriod[];
  portfolioSettings?: PortfolioSettings[];
  portfolioTypes?: PortfolioType[];
  portfolioTypeVersions?: PortfolioTypeVersion[];
  activityTemplates?: ActivityTemplate[];
  activityTemplateVersions?: ActivityTemplateVersion[];
  activityTemplateVisibilityRules?: ActivityTemplateVisibilityRule[];
}, objectStorage?: ObjectStorageClient): EvidenceRepository {
  return {
    async listPortfolios() {
      return [fallback.portfolio];
    },
    async getPortfolio(id) {
      return id === fallback.portfolio.id || id === "demo" ? fallback.portfolio : undefined;
    },
    async listPortfolioTypes(tenantId) {
      return (fallback.portfolioTypes ?? []).filter(
        (portfolioType) =>
          portfolioType.tenantId === tenantId && portfolioType.status !== "archived"
      );
    },
    async savePortfolioType(portfolioType) {
      upsertById(fallback.portfolioTypes, portfolioType);
      return portfolioType;
    },
    async listPortfolioTypeVersions(portfolioTypeId) {
      return (fallback.portfolioTypeVersions ?? []).filter(
        (version) => version.portfolioTypeId === portfolioTypeId
      );
    },
    async savePortfolioTypeVersion(version) {
      upsertById(fallback.portfolioTypeVersions, version);
      return version;
    },
    async listActivityTemplates(tenantId) {
      return (fallback.activityTemplates ?? []).filter(
        (template) => template.tenantId === tenantId && template.status !== "archived"
      );
    },
    async saveActivityTemplate(template) {
      upsertById(fallback.activityTemplates, template);
      return template;
    },
    async listActivityTemplateVersions(activityTemplateId) {
      return (fallback.activityTemplateVersions ?? []).filter(
        (version) => version.activityTemplateId === activityTemplateId
      );
    },
    async saveActivityTemplateVersion(version) {
      upsertById(fallback.activityTemplateVersions, version);
      return version;
    },
    async listActivityTemplateVisibilityRules(activityTemplateVersionId) {
      return (fallback.activityTemplateVisibilityRules ?? []).filter(
        (rule) =>
          rule.activityTemplateVersionId === activityTemplateVersionId &&
          rule.status !== "archived"
      );
    },
    async saveActivityTemplateVisibilityRule(rule) {
      upsertById(fallback.activityTemplateVisibilityRules, rule);
      return rule;
    },
    async getPortfolioSettings(portfolioId) {
      if (portfolioId !== fallback.portfolio.id && portfolioId !== "demo") return undefined;
      return (fallback.portfolioSettings ?? []).find(
        (settings) => settings.portfolioId === fallback.portfolio.id
      );
    },
    async savePortfolioSettings(settings) {
      upsertById(fallback.portfolioSettings, settings);
      return settings;
    },
    async listActivities(portfolioId) {
      if (portfolioId !== fallback.portfolio.id && portfolioId !== "demo") return [];
      return fallback.activities;
    },
    async saveActivity(activity) {
      upsertById(fallback.activities, activity);
      return activity;
    },
    async listTrainingStages(portfolioId) {
      if (portfolioId !== fallback.portfolio.id && portfolioId !== "demo") return [];
      return fallback.trainingStages ?? [];
    },
    async saveTrainingStage(stage) {
      upsertById(fallback.trainingStages, stage);
      return stage;
    },
    async listPortfolioFolders(portfolioId) {
      if (portfolioId !== fallback.portfolio.id && portfolioId !== "demo") return [];
      return fallback.portfolioFolders ?? [];
    },
    async savePortfolioFolder(folder) {
      upsertById(fallback.portfolioFolders, folder);
      return folder;
    },
    async listReviewPeriods(portfolioId) {
      if (portfolioId !== fallback.portfolio.id && portfolioId !== "demo") return [];
      return fallback.reviewPeriods ?? [];
    },
    async saveReviewPeriod(period) {
      upsertById(fallback.reviewPeriods, period);
      return period;
    },
    async listCareerEntries(portfolioId) {
      if (portfolioId !== fallback.portfolio.id && portfolioId !== "demo") return [];
      return fallback.careerEntries ?? [];
    },
    async saveCareerEntry(entry) {
      upsertById(fallback.careerEntries, entry);
      return entry;
    },
    async listActivityAttachments(activityId) {
      return (fallback.activityAttachments ?? []).filter(
        (attachment) => attachment.activityId === activityId
      );
    },
    async saveActivityAttachment(attachment) {
      upsertById(fallback.activityAttachments, attachment);
      return attachment;
    },
    async getFileContent(fileId) {
      const content = (fallback.fileContents ?? []).find((item) => item.fileId === fileId);
      if (
        content &&
        objectStorage &&
        content.storageProvider !== "runtime" &&
        content.contentBase64 === ""
      ) {
        return objectStorage.getObject(content);
      }
      return content;
    },
    async saveFileContent(content) {
      if (objectStorage && content.storageProvider !== "runtime") {
        await objectStorage.putObject(content);
        upsertByFileId(fallback.fileContents, { ...content, contentBase64: "" });
        return content;
      }
      upsertByFileId(fallback.fileContents, content);
      return content;
    },
    async listActivityComments(activityId) {
      return (fallback.activityComments ?? []).filter(
        (comment) => comment.activityId === activityId
      );
    },
    async saveActivityComment(comment) {
      upsertById(fallback.activityComments, comment);
      return comment;
    },
    async listActivityRevisions(activityId) {
      return (fallback.activityRevisions ?? [])
        .filter((revision) => revision.activityId === activityId)
        .sort((left, right) => right.revisionNumber - left.revisionNumber);
    },
    async saveActivityRevision(revision) {
      upsertActivityRevision(fallback.activityRevisions, revision);
      return revision;
    },
    async listActivityCurriculumMappings(activityId) {
      return (fallback.activityCurriculumMappings ?? [])
        .filter((mapping) => mapping.activityId === activityId)
        .sort((left, right) =>
          left.curriculumNodeId.localeCompare(right.curriculumNodeId)
        );
    },
    async saveActivityCurriculumMapping(mapping) {
      upsertActivityCurriculumMapping(
        fallback.activityCurriculumMappings,
        mapping
      );
      return mapping;
    },
    async listActivityFlags(activityId) {
      return (fallback.activityFlags ?? []).filter(
        (flag) => flag.activityId === activityId
      );
    },
    async saveActivityFlag(flag) {
      upsertById(fallback.activityFlags, flag);
      return flag;
    },
    async listActivityLinks(activityId) {
      return (fallback.activityLinks ?? []).filter(
        (link) =>
          link.sourceActivityId === activityId || link.targetActivityId === activityId
      );
    },
    async saveActivityLink(link) {
      upsertById(fallback.activityLinks, link);
      return link;
    },
    async listTags(tenantId) {
      return (fallback.tags ?? []).filter(
        (tag) => tag.tenantId === tenantId && tag.status !== "archived"
      );
    },
    async saveTag(tag) {
      upsertById(fallback.tags, tag);
      return tag;
    },
    async listActivityTagAssignments(activityId) {
      return (fallback.activityTagAssignments ?? []).filter(
        (assignment) => assignment.activityId === activityId
      );
    },
    async saveActivityTagAssignment(assignment) {
      upsertById(fallback.activityTagAssignments, assignment);
      return assignment;
    },
    async listCaseLogSafetyChecks(caseLogActivityId) {
      return (fallback.caseLogSafetyChecks ?? [])
        .filter((check) => check.caseLogActivityId === caseLogActivityId)
        .sort((left, right) => right.checkedAt.localeCompare(left.checkedAt));
    },
    async saveCaseLogSafetyCheck(check) {
      upsertById(fallback.caseLogSafetyChecks, check);
      return check;
    },
    async updateActivityRedactionStatus(activityId, redactionStatus) {
      return updateMemoryActivityRedactionStatus(fallback, activityId, redactionStatus);
    },
    async listPdpItems(portfolioId) {
      if (portfolioId !== fallback.portfolio.id && portfolioId !== "demo") return [];
      return fallback.pdpItems ?? [];
    },
    async savePdpItem(item) {
      upsertById(fallback.pdpItems, item);
      return item;
    },
    async listPdpEvidenceLinks(pdpItemId) {
      return (fallback.pdpEvidenceLinks ?? [])
        .filter((link) => link.pdpItemId === pdpItemId)
        .sort((left, right) => left.activityId.localeCompare(right.activityId));
    },
    async savePdpEvidenceLink(link) {
      upsertPdpEvidenceLink(fallback.pdpEvidenceLinks, link);
      return link;
    },
    async listPdpCurriculumMappings(pdpItemId) {
      return (fallback.pdpCurriculumMappings ?? [])
        .filter((mapping) => mapping.pdpItemId === pdpItemId)
        .sort((left, right) =>
          left.curriculumNodeId.localeCompare(right.curriculumNodeId)
        );
    },
    async savePdpCurriculumMapping(mapping) {
      upsertPdpCurriculumMapping(fallback.pdpCurriculumMappings, mapping);
      return mapping;
    },
    async listCoverageSnapshots(portfolioId) {
      if (portfolioId !== fallback.portfolio.id && portfolioId !== "demo") return [];
      return (fallback.coverageSnapshots ?? []).sort((left, right) =>
        right.generatedAt.localeCompare(left.generatedAt)
      );
    },
    async saveCoverageSnapshot(snapshot) {
      upsertById(fallback.coverageSnapshots, snapshot);
      return snapshot;
    },
    async listPdpActions(pdpItemId) {
      return (fallback.pdpActions ?? []).filter((action) => action.pdpItemId === pdpItemId);
    },
    async savePdpAction(action) {
      upsertById(fallback.pdpActions, action);
      return action;
    },
    async listPdpReviews(pdpItemId) {
      return (fallback.pdpReviews ?? []).filter((review) => review.pdpItemId === pdpItemId);
    },
    async savePdpReview(review) {
      upsertById(fallback.pdpReviews, review);
      return review;
    },
    async close() {
      return;
    }
  };
}

function createPostgresEvidenceRepository(
  pool: QueryPool,
  fallback: {
    portfolio: Portfolio;
    activities: Activity[];
    activityAttachments?: ActivityAttachment[];
    fileContents?: RuntimeFileContent[];
    activityComments?: ActivityComment[];
    activityRevisions?: ActivityRevision[];
    activityCurriculumMappings?: ActivityCurriculumMapping[];
    activityFlags?: ActivityFlag[];
    activityLinks?: ActivityLink[];
    tags?: ActivityTag[];
    activityTagAssignments?: ActivityTagAssignment[];
    caseLogSafetyChecks?: CaseLogSafetyCheck[];
    pdpItems?: PdpItem[];
    pdpEvidenceLinks?: PdpEvidenceLink[];
    pdpCurriculumMappings?: PdpCurriculumMapping[];
    coverageSnapshots?: CoverageSnapshotRecord[];
    pdpActions?: PdpAction[];
    pdpReviews?: PdpReview[];
    careerEntries?: CareerEntry[];
    trainingStages?: TrainingStage[];
    portfolioFolders?: PortfolioFolder[];
    reviewPeriods?: ReviewPeriod[];
    portfolioSettings?: PortfolioSettings[];
    portfolioTypes?: PortfolioType[];
    portfolioTypeVersions?: PortfolioTypeVersion[];
    activityTemplates?: ActivityTemplate[];
    activityTemplateVersions?: ActivityTemplateVersion[];
    activityTemplateVisibilityRules?: ActivityTemplateVisibilityRule[];
  },
  objectStorage?: ObjectStorageClient
): EvidenceRepository {
  return {
    async listPortfolios() {
      return withFallback(async () => {
        const result = await pool.query<PortfolioRow>(`
          select id, tenant_id, portfolio_type_id, portfolio_type_version_id,
                 owner_user_id, programme_id, programme_version_id, cohort_id,
                 title, training_start_date, expected_completion_date,
                 actual_completion_date, portfolio_status, visibility_status,
                 current_training_level, current_curriculum_version_id
          from portfolios
          order by created_at
          limit 20
        `);
        return result.rows.map(portfolioFromRow);
      }, () => [fallback.portfolio]);
    },
    async getPortfolio(id) {
      return withFallback(async () => {
        const result =
          id === "demo"
            ? await pool.query<PortfolioRow>(`
                select id, tenant_id, portfolio_type_id, portfolio_type_version_id,
                       owner_user_id, programme_id, programme_version_id, cohort_id,
                       title, training_start_date, expected_completion_date,
                       actual_completion_date, portfolio_status, visibility_status,
                       current_training_level, current_curriculum_version_id
                from portfolios
                order by created_at
                limit 1
              `)
            : await pool.query<PortfolioRow>(
                `
                  select id, tenant_id, portfolio_type_id, portfolio_type_version_id,
                         owner_user_id, programme_id, programme_version_id, cohort_id,
                         title, training_start_date, expected_completion_date,
                         actual_completion_date, portfolio_status, visibility_status,
                         current_training_level, current_curriculum_version_id
                  from portfolios
                  where id = $1
                  limit 1
                `,
                [id]
              );

        return result.rows[0] ? portfolioFromRow(result.rows[0]) : undefined;
      }, () => (id === fallback.portfolio.id || id === "demo" ? fallback.portfolio : undefined));
    },
    async listPortfolioTypes(tenantId) {
      return withFallback(async () => {
        const result = await pool.query<PortfolioTypeRow>(
          `
            select id, tenant_id, name, description, owner_role_key,
                   default_curriculum_framework_id, default_form_pack_id,
                   owner_organisation_id, status, metadata_jsonb
            from portfolio_types
            where tenant_id = $1 and deleted_at is null
            order by name
          `,
          [tenantId]
        );
        return result.rows.map(portfolioTypeFromRow);
      }, () =>
        (fallback.portfolioTypes ?? []).filter(
          (portfolioType) =>
            portfolioType.tenantId === tenantId && portfolioType.status !== "archived"
        )
      );
    },
    async savePortfolioType(portfolioType) {
      return withFallback(async () => {
        const result = await pool.query<PortfolioTypeRow>(
          `
            insert into portfolio_types (
              id, tenant_id, name, description, owner_role_key,
              default_curriculum_framework_id, default_form_pack_id,
              owner_organisation_id, status, metadata_jsonb
            )
            values ($1, $2, $3, $4, $5, $6::uuid, $7::uuid, $8::uuid, $9, $10::jsonb)
            on conflict (id) do update set
              name = excluded.name,
              description = excluded.description,
              owner_role_key = excluded.owner_role_key,
              default_curriculum_framework_id = excluded.default_curriculum_framework_id,
              default_form_pack_id = excluded.default_form_pack_id,
              owner_organisation_id = excluded.owner_organisation_id,
              status = excluded.status,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, tenant_id, name, description, owner_role_key,
                      default_curriculum_framework_id, default_form_pack_id,
                      owner_organisation_id, status, metadata_jsonb
          `,
          [
            portfolioType.id,
            portfolioType.tenantId,
            portfolioType.name,
            portfolioType.description ?? null,
            portfolioType.ownerRoleKey,
            portfolioType.defaultCurriculumFrameworkId ?? null,
            portfolioType.defaultFormPackId ?? null,
            portfolioType.ownerOrganisationId ?? null,
            portfolioType.status,
            portfolioType.metadata,
          ]
        );
        return portfolioTypeFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.portfolioTypes, portfolioType);
        return portfolioType;
      });
    },
    async listPortfolioTypeVersions(portfolioTypeId) {
      return withFallback(async () => {
        const result = await pool.query<PortfolioTypeVersionRow>(
          `
            select id, portfolio_type_id, version_label, effective_from,
                   effective_to, default_layout_jsonb,
                   default_folder_rules_jsonb, default_activity_templates_jsonb,
                   default_permissions_jsonb, schema_jsonb,
                   publication_status, published_at, published_by_user_id,
                   metadata_jsonb
            from portfolio_type_versions
            where portfolio_type_id = $1 and deleted_at is null
            order by effective_from desc nulls last, version_label desc
          `,
          [portfolioTypeId]
        );
        return result.rows.map(portfolioTypeVersionFromRow);
      }, () =>
        (fallback.portfolioTypeVersions ?? []).filter(
          (version) => version.portfolioTypeId === portfolioTypeId
        )
      );
    },
    async savePortfolioTypeVersion(version) {
      return withFallback(async () => {
        const result = await pool.query<PortfolioTypeVersionRow>(
          `
            insert into portfolio_type_versions (
              id, portfolio_type_id, version_label, effective_from,
              effective_to, default_layout_jsonb, default_folder_rules_jsonb,
              default_activity_templates_jsonb, default_permissions_jsonb,
              schema_jsonb, publication_status, published_at,
              published_by_user_id, metadata_jsonb
            )
            values (
              $1, $2, $3, $4::timestamptz, $5::timestamptz, $6::jsonb,
              $7::jsonb, $8::jsonb, $9::jsonb, $10::jsonb, $11,
              $12::timestamptz, $13, $14::jsonb
            )
            on conflict (portfolio_type_id, version_label) do update set
              effective_from = excluded.effective_from,
              effective_to = excluded.effective_to,
              default_layout_jsonb = excluded.default_layout_jsonb,
              default_folder_rules_jsonb = excluded.default_folder_rules_jsonb,
              default_activity_templates_jsonb = excluded.default_activity_templates_jsonb,
              default_permissions_jsonb = excluded.default_permissions_jsonb,
              schema_jsonb = excluded.schema_jsonb,
              publication_status = excluded.publication_status,
              published_at = excluded.published_at,
              published_by_user_id = excluded.published_by_user_id,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, portfolio_type_id, version_label, effective_from,
                      effective_to, default_layout_jsonb,
                      default_folder_rules_jsonb,
                      default_activity_templates_jsonb,
                      default_permissions_jsonb, schema_jsonb,
                      publication_status, published_at, published_by_user_id,
                      metadata_jsonb
          `,
          [
            version.id,
            version.portfolioTypeId,
            version.versionLabel,
            version.effectiveFrom ?? null,
            version.effectiveTo ?? null,
            version.defaultLayout,
            version.defaultFolderRules,
            version.defaultActivityTemplates,
            version.defaultPermissions,
            version.schema,
            version.publicationStatus,
            version.publishedAt ?? null,
            version.publishedByUserId ?? null,
            version.metadata,
          ]
        );
        return portfolioTypeVersionFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.portfolioTypeVersions, version);
        return version;
      });
    },
    async listActivityTemplates(tenantId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityTemplateRow>(
          `
            select id, tenant_id, portfolio_type_id, name, activity_type,
                   description, icon_key, owner_organisation_id, status,
                   metadata_jsonb
            from activity_templates
            where tenant_id = $1 and deleted_at is null
            order by name
          `,
          [tenantId]
        );
        return result.rows.map(activityTemplateFromRow);
      }, () =>
        (fallback.activityTemplates ?? []).filter(
          (template) => template.tenantId === tenantId && template.status !== "archived"
        )
      );
    },
    async saveActivityTemplate(template) {
      return withFallback(async () => {
        const result = await pool.query<ActivityTemplateRow>(
          `
            insert into activity_templates (
              id, tenant_id, portfolio_type_id, name, activity_type,
              description, icon_key, owner_organisation_id, status,
              metadata_jsonb
            )
            values ($1, $2, $3::uuid, $4, $5, $6, $7, $8::uuid, $9, $10::jsonb)
            on conflict (id) do update set
              portfolio_type_id = excluded.portfolio_type_id,
              name = excluded.name,
              activity_type = excluded.activity_type,
              description = excluded.description,
              icon_key = excluded.icon_key,
              owner_organisation_id = excluded.owner_organisation_id,
              status = excluded.status,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, tenant_id, portfolio_type_id, name, activity_type,
                      description, icon_key, owner_organisation_id, status,
                      metadata_jsonb
          `,
          [
            template.id,
            template.tenantId,
            template.portfolioTypeId ?? null,
            template.name,
            template.activityType,
            template.description ?? null,
            template.iconKey ?? null,
            template.ownerOrganisationId ?? null,
            template.status,
            template.metadata,
          ]
        );
        return activityTemplateFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.activityTemplates, template);
        return template;
      });
    },
    async listActivityTemplateVersions(activityTemplateId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityTemplateVersionRow>(
          `
            select id, activity_template_id, version_label, effective_from,
                   effective_to, schema_jsonb, publication_status,
                   published_at, published_by_user_id, metadata_jsonb
            from activity_template_versions
            where activity_template_id = $1 and deleted_at is null
            order by effective_from desc nulls last, version_label desc
          `,
          [activityTemplateId]
        );
        return result.rows.map(activityTemplateVersionFromRow);
      }, () =>
        (fallback.activityTemplateVersions ?? []).filter(
          (version) => version.activityTemplateId === activityTemplateId
        )
      );
    },
    async saveActivityTemplateVersion(version) {
      return withFallback(async () => {
        const result = await pool.query<ActivityTemplateVersionRow>(
          `
            insert into activity_template_versions (
              id, activity_template_id, version_label, effective_from,
              effective_to, schema_jsonb, publication_status, published_at,
              published_by_user_id, metadata_jsonb
            )
            values (
              $1, $2, $3, $4::timestamptz, $5::timestamptz, $6::jsonb,
              $7, $8::timestamptz, $9, $10::jsonb
            )
            on conflict (activity_template_id, version_label) do update set
              effective_from = excluded.effective_from,
              effective_to = excluded.effective_to,
              schema_jsonb = excluded.schema_jsonb,
              publication_status = excluded.publication_status,
              published_at = excluded.published_at,
              published_by_user_id = excluded.published_by_user_id,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, activity_template_id, version_label, effective_from,
                      effective_to, schema_jsonb, publication_status,
                      published_at, published_by_user_id, metadata_jsonb
          `,
          [
            version.id,
            version.activityTemplateId,
            version.versionLabel,
            version.effectiveFrom ?? null,
            version.effectiveTo ?? null,
            version.schema,
            version.publicationStatus,
            version.publishedAt ?? null,
            version.publishedByUserId ?? null,
            version.metadata,
          ]
        );
        return activityTemplateVersionFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.activityTemplateVersions, version);
        return version;
      });
    },
    async listActivityTemplateVisibilityRules(activityTemplateVersionId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityTemplateVisibilityRuleRow>(
          `
            select id, activity_template_version_id, role_key, can_create,
                   can_view, can_edit_before_submit, can_comment,
                   can_map_to_curriculum, constraints_jsonb, status,
                   metadata_jsonb
            from activity_template_visibility_rules
            where activity_template_version_id = $1 and deleted_at is null
            order by role_key
          `,
          [activityTemplateVersionId]
        );
        return result.rows.map(activityTemplateVisibilityRuleFromRow);
      }, () =>
        (fallback.activityTemplateVisibilityRules ?? []).filter(
          (rule) =>
            rule.activityTemplateVersionId === activityTemplateVersionId &&
            rule.status !== "archived"
        )
      );
    },
    async saveActivityTemplateVisibilityRule(rule) {
      return withFallback(async () => {
        const result = await pool.query<ActivityTemplateVisibilityRuleRow>(
          `
            insert into activity_template_visibility_rules (
              id, activity_template_version_id, role_key, can_create,
              can_view, can_edit_before_submit, can_comment,
              can_map_to_curriculum, constraints_jsonb, status,
              metadata_jsonb
            )
            values ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11::jsonb)
            on conflict (activity_template_version_id, role_key) do update set
              can_create = excluded.can_create,
              can_view = excluded.can_view,
              can_edit_before_submit = excluded.can_edit_before_submit,
              can_comment = excluded.can_comment,
              can_map_to_curriculum = excluded.can_map_to_curriculum,
              constraints_jsonb = excluded.constraints_jsonb,
              status = excluded.status,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, activity_template_version_id, role_key, can_create,
                      can_view, can_edit_before_submit, can_comment,
                      can_map_to_curriculum, constraints_jsonb, status,
                      metadata_jsonb
          `,
          [
            rule.id,
            rule.activityTemplateVersionId,
            rule.roleKey,
            rule.canCreate,
            rule.canView,
            rule.canEditBeforeSubmit,
            rule.canComment,
            rule.canMapToCurriculum,
            rule.constraints,
            rule.status,
            rule.metadata,
          ]
        );
        return activityTemplateVisibilityRuleFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.activityTemplateVisibilityRules, rule);
        return rule;
      });
    },
    async getPortfolioSettings(portfolioId) {
      return withFallback(async () => {
        const result = await pool.query<PortfolioSettingsRow>(
          `
            select id, portfolio_id, allow_supervisor_comments,
                   allow_trainee_private_reflections, allow_external_assessors,
                   require_ai_redaction_before_submit,
                   require_supervisor_attestation_for_case_import,
                   settings_jsonb, metadata_jsonb
            from portfolio_settings
            where portfolio_id = $1
            limit 1
          `,
          [portfolioId]
        );
        return result.rows[0] ? portfolioSettingsFromRow(result.rows[0]) : undefined;
      }, () =>
        portfolioId === fallback.portfolio.id || portfolioId === "demo"
          ? (fallback.portfolioSettings ?? []).find(
              (settings) => settings.portfolioId === fallback.portfolio.id
            )
          : undefined
      );
    },
    async savePortfolioSettings(settings) {
      return withFallback(async () => {
        const result = await pool.query<PortfolioSettingsRow>(
          `
            insert into portfolio_settings (
              id, portfolio_id, allow_supervisor_comments,
              allow_trainee_private_reflections, allow_external_assessors,
              require_ai_redaction_before_submit,
              require_supervisor_attestation_for_case_import,
              settings_jsonb, metadata_jsonb
            )
            values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb)
            on conflict (portfolio_id) do update set
              allow_supervisor_comments = excluded.allow_supervisor_comments,
              allow_trainee_private_reflections = excluded.allow_trainee_private_reflections,
              allow_external_assessors = excluded.allow_external_assessors,
              require_ai_redaction_before_submit = excluded.require_ai_redaction_before_submit,
              require_supervisor_attestation_for_case_import =
                excluded.require_supervisor_attestation_for_case_import,
              settings_jsonb = excluded.settings_jsonb,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, portfolio_id, allow_supervisor_comments,
                      allow_trainee_private_reflections, allow_external_assessors,
                      require_ai_redaction_before_submit,
                      require_supervisor_attestation_for_case_import,
                      settings_jsonb, metadata_jsonb
          `,
          [
            settings.id,
            settings.portfolioId,
            settings.allowSupervisorComments,
            settings.allowTraineePrivateReflections,
            settings.allowExternalAssessors,
            settings.requireAiRedactionBeforeSubmit,
            settings.requireSupervisorAttestationForCaseImport,
            settings.settings,
            settings.metadata
          ]
        );
        return portfolioSettingsFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.portfolioSettings, settings);
        return settings;
      });
    },
    async listActivities(portfolioId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityRow>(
          `
            select a.id, a.tenant_id, a.portfolio_id, a.activity_template_version_id,
                   a.folder_id, a.training_stage_id, a.review_period_id,
                   a.placement_id, a.creator_user_id, a.owner_user_id,
                   a.activity_type, a.title, a.occurred_on, a.summary,
                   a.body_jsonb, a.visibility, a.submission_status,
                   a.redaction_status, a.source_type, a.source_system,
                   a.source_reference, a.metadata_jsonb,
                   cl.case_date as case_log_case_date,
                   cl.case_date_precision as case_log_case_date_precision,
                   cl.specialty as case_log_specialty,
                   cl.setting as case_log_setting,
                   cl.patient_age_band as case_log_patient_age_band,
                   cl.patient_gender_code as case_log_patient_gender_code,
                   cl.clinical_theme as case_log_clinical_theme,
                   cl.diagnosis_category as case_log_diagnosis_category,
                   cl.procedure_category as case_log_procedure_category,
                   cl.complexity_level as case_log_complexity_level,
                   cl.trainee_role as case_log_trainee_role,
                   cl.reflection_summary as case_log_reflection_summary,
                   cl.deidentified_confirmed as case_log_deidentified_confirmed
            from activities a
            left join case_logs cl on cl.activity_id = a.id and cl.deleted_at is null
            where a.portfolio_id = $1
            order by a.created_at desc
          `,
          [portfolioId]
        );

        return result.rows.map(activityFromRow);
      }, () => (portfolioId === fallback.portfolio.id || portfolioId === "demo" ? fallback.activities : []));
    },
    async saveActivity(activity) {
      return withFallback(async () => {
        const metadata = {
          tagIds: activity.tagIds,
          fileIds: activity.fileIds,
          curriculumNodeIds: activity.curriculumNodeIds
        };
        const result = await pool.query<ActivityRow>(
          `
            insert into activities (
              id, tenant_id, portfolio_id, activity_template_version_id,
              folder_id, training_stage_id, review_period_id, placement_id,
              creator_user_id, owner_user_id, activity_type, title, occurred_on,
              summary, body_jsonb, visibility, submission_status, redaction_status,
              source_type, source_system, source_reference, metadata_jsonb
            )
            values (
              $1, $2, $3, $4::uuid, $5::uuid, $6::uuid, $7::uuid, $8::uuid,
              $9, $10, $11, $12, $13::date, $14, $15::jsonb, $16, $17,
              $18, $19, $20, $21, $22::jsonb
            )
            on conflict (id) do update set
              activity_template_version_id = excluded.activity_template_version_id,
              folder_id = excluded.folder_id,
              training_stage_id = excluded.training_stage_id,
              review_period_id = excluded.review_period_id,
              placement_id = excluded.placement_id,
              title = excluded.title,
              occurred_on = excluded.occurred_on,
              summary = excluded.summary,
              body_jsonb = excluded.body_jsonb,
              visibility = excluded.visibility,
              submission_status = excluded.submission_status,
              redaction_status = excluded.redaction_status,
              source_type = excluded.source_type,
              source_system = excluded.source_system,
              source_reference = excluded.source_reference,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, tenant_id, portfolio_id, activity_template_version_id,
                      folder_id, training_stage_id, review_period_id,
                      placement_id, creator_user_id, owner_user_id,
                      activity_type, title, occurred_on, summary, body_jsonb,
                      visibility, submission_status, redaction_status,
                      source_type, source_system, source_reference,
                      metadata_jsonb
          `,
          [
            activity.id,
            activity.tenantId,
            activity.portfolioId,
            activity.activityTemplateVersionId ?? null,
            activity.folderId ?? null,
            activity.trainingStageId ?? null,
            activity.reviewPeriodId ?? null,
            activity.placementId ?? null,
            activity.creatorUserId,
            activity.ownerUserId,
            activity.activityType,
            activity.title,
            activity.occurredOn ?? null,
            activity.summary ?? null,
            activity.body,
            activity.visibility,
            activity.submissionStatus,
            activity.redactionStatus,
            activity.sourceType ?? "manual",
            activity.sourceSystem ?? null,
            activity.sourceReference ?? null,
            metadata
          ]
        );

        const savedActivity = { ...activityFromRow(result.rows[0]), body: activity.body };
        if (savedActivity.activityType === "case_log") {
          await upsertCaseLogForActivity(pool, savedActivity);
        }

        return savedActivity;
      }, () => createMemorySave(fallback, activity));
    },
    async listTrainingStages(portfolioId) {
      return withFallback(async () => {
        const result = await pool.query<TrainingStageRow>(
          `
            select id, portfolio_id, curriculum_version_id, code, title,
                   starts_on, ends_on, ltft_percent, status, metadata_jsonb
            from training_stages
            where portfolio_id = $1
            order by starts_on desc nulls last, code
          `,
          [portfolioId]
        );
        return result.rows.map(trainingStageFromRow);
      }, () =>
        portfolioId === fallback.portfolio.id || portfolioId === "demo"
          ? fallback.trainingStages ?? []
          : []
      );
    },
    async saveTrainingStage(stage) {
      return withFallback(async () => {
        const result = await pool.query<TrainingStageRow>(
          `
            insert into training_stages (
              id, portfolio_id, curriculum_version_id, code, title, starts_on,
              ends_on, ltft_percent, status, metadata_jsonb
            )
            values ($1, $2, $3::uuid, $4, $5, $6::date, $7::date, $8, $9, $10::jsonb)
            on conflict (id) do update set
              curriculum_version_id = excluded.curriculum_version_id,
              code = excluded.code,
              title = excluded.title,
              starts_on = excluded.starts_on,
              ends_on = excluded.ends_on,
              ltft_percent = excluded.ltft_percent,
              status = excluded.status,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, portfolio_id, curriculum_version_id, code, title,
                      starts_on, ends_on, ltft_percent, status, metadata_jsonb
          `,
          [
            stage.id,
            stage.portfolioId,
            stage.curriculumVersionId ?? null,
            stage.code,
            stage.title,
            stage.startsOn ?? null,
            stage.endsOn ?? null,
            stage.ltftPercent,
            stage.status,
            stage.metadata
          ]
        );
        return trainingStageFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.trainingStages, stage);
        return stage;
      });
    },
    async listPortfolioFolders(portfolioId) {
      return withFallback(async () => {
        const result = await pool.query<PortfolioFolderRow>(
          `
            select id, portfolio_id, training_stage_id, parent_folder_id,
                   folder_type, name, description, starts_on, ends_on,
                   sort_order, included_in_reviews_by_default, status,
                   metadata_jsonb
            from portfolio_folders
            where portfolio_id = $1
            order by sort_order, starts_on desc nulls last, name
          `,
          [portfolioId]
        );
        return result.rows.map(portfolioFolderFromRow);
      }, () =>
        portfolioId === fallback.portfolio.id || portfolioId === "demo"
          ? fallback.portfolioFolders ?? []
          : []
      );
    },
    async savePortfolioFolder(folder) {
      return withFallback(async () => {
        const result = await pool.query<PortfolioFolderRow>(
          `
            insert into portfolio_folders (
              id, portfolio_id, training_stage_id, parent_folder_id,
              folder_type, name, description, starts_on, ends_on, sort_order,
              included_in_reviews_by_default, status, metadata_jsonb
            )
            values (
              $1, $2, $3::uuid, $4::uuid, $5, $6, $7, $8::date, $9::date,
              $10, $11, $12, $13::jsonb
            )
            on conflict (id) do update set
              training_stage_id = excluded.training_stage_id,
              parent_folder_id = excluded.parent_folder_id,
              folder_type = excluded.folder_type,
              name = excluded.name,
              description = excluded.description,
              starts_on = excluded.starts_on,
              ends_on = excluded.ends_on,
              sort_order = excluded.sort_order,
              included_in_reviews_by_default = excluded.included_in_reviews_by_default,
              status = excluded.status,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, portfolio_id, training_stage_id, parent_folder_id,
                      folder_type, name, description, starts_on, ends_on,
                      sort_order, included_in_reviews_by_default, status,
                      metadata_jsonb
          `,
          [
            folder.id,
            folder.portfolioId,
            folder.trainingStageId ?? null,
            folder.parentFolderId ?? null,
            folder.folderType,
            folder.name,
            folder.description ?? null,
            folder.startsOn ?? null,
            folder.endsOn ?? null,
            folder.sortOrder,
            folder.includedInReviewsByDefault,
            folder.status,
            folder.metadata
          ]
        );
        return portfolioFolderFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.portfolioFolders, folder);
        return folder;
      });
    },
    async listReviewPeriods(portfolioId) {
      return withFallback(async () => {
        const result = await pool.query<ReviewPeriodRow>(
          `
            select id, portfolio_id, training_stage_id, folder_id, name,
                   review_type, starts_on, ends_on, lock_status, locked_at,
                   locked_by_user_id, metadata_jsonb
            from review_periods
            where portfolio_id = $1
            order by starts_on desc nulls last, name
          `,
          [portfolioId]
        );
        return result.rows.map(reviewPeriodFromRow);
      }, () =>
        portfolioId === fallback.portfolio.id || portfolioId === "demo"
          ? fallback.reviewPeriods ?? []
          : []
      );
    },
    async saveReviewPeriod(period) {
      return withFallback(async () => {
        const result = await pool.query<ReviewPeriodRow>(
          `
            insert into review_periods (
              id, portfolio_id, training_stage_id, folder_id, name,
              review_type, starts_on, ends_on, lock_status, locked_at,
              locked_by_user_id, metadata_jsonb
            )
            values (
              $1, $2, $3::uuid, $4::uuid, $5, $6, $7::date, $8::date,
              $9, $10::timestamptz, $11, $12::jsonb
            )
            on conflict (id) do update set
              training_stage_id = excluded.training_stage_id,
              folder_id = excluded.folder_id,
              name = excluded.name,
              review_type = excluded.review_type,
              starts_on = excluded.starts_on,
              ends_on = excluded.ends_on,
              lock_status = excluded.lock_status,
              locked_at = excluded.locked_at,
              locked_by_user_id = excluded.locked_by_user_id,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, portfolio_id, training_stage_id, folder_id, name,
                      review_type, starts_on, ends_on, lock_status, locked_at,
                      locked_by_user_id, metadata_jsonb
          `,
          [
            period.id,
            period.portfolioId,
            period.trainingStageId ?? null,
            period.folderId ?? null,
            period.name,
            period.reviewType,
            period.startsOn ?? null,
            period.endsOn ?? null,
            period.lockStatus,
            period.lockedAt ?? null,
            period.lockedByUserId ?? null,
            period.metadata
          ]
        );
        return reviewPeriodFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.reviewPeriods, period);
        return period;
      });
    },
    async listCareerEntries(portfolioId) {
      return withFallback(async () => {
        const result = await pool.query<CareerEntryRow>(
          `
            select id, portfolio_id, entry_type, title, organisation_id,
                   department_id, starts_on, ends_on, ltft_percent,
                   description, verified_by_user_id, verified_at, status,
                   metadata_jsonb
            from career_entries
            where portfolio_id = $1
            order by starts_on desc nulls last, title
          `,
          [portfolioId]
        );
        return result.rows.map(careerEntryFromRow);
      }, () =>
        portfolioId === fallback.portfolio.id || portfolioId === "demo"
          ? fallback.careerEntries ?? []
          : []
      );
    },
    async saveCareerEntry(entry) {
      return withFallback(async () => {
        const result = await pool.query<CareerEntryRow>(
          `
            insert into career_entries (
              id, portfolio_id, entry_type, title, organisation_id,
              department_id, starts_on, ends_on, ltft_percent, description,
              verified_by_user_id, verified_at, status, metadata_jsonb
            )
            values (
              $1, $2, $3, $4, $5::uuid, $6::uuid, $7::date, $8::date,
              $9, $10, $11, $12::timestamptz, $13, $14::jsonb
            )
            on conflict (id) do update set
              entry_type = excluded.entry_type,
              title = excluded.title,
              organisation_id = excluded.organisation_id,
              department_id = excluded.department_id,
              starts_on = excluded.starts_on,
              ends_on = excluded.ends_on,
              ltft_percent = excluded.ltft_percent,
              description = excluded.description,
              verified_by_user_id = excluded.verified_by_user_id,
              verified_at = excluded.verified_at,
              status = excluded.status,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, portfolio_id, entry_type, title, organisation_id,
                      department_id, starts_on, ends_on, ltft_percent,
                      description, verified_by_user_id, verified_at, status,
                      metadata_jsonb
          `,
          [
            entry.id,
            entry.portfolioId,
            entry.entryType,
            entry.title,
            entry.organisationId ?? null,
            entry.departmentId ?? null,
            entry.startsOn ?? null,
            entry.endsOn ?? null,
            entry.ltftPercent,
            entry.description ?? null,
            entry.verifiedByUserId ?? null,
            entry.verifiedAt ?? null,
            entry.status,
            entry.metadata
          ]
        );
        return careerEntryFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.careerEntries, entry);
        return entry;
      });
    },
    async listActivityAttachments(activityId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityAttachmentRow>(
          `
            select aa.id, aa.activity_id, aa.file_id, aa.attachment_type,
                   aa.caption, aa.redaction_status, aa.virus_scan_status,
                   aa.uploaded_by_user_id, aa.created_at,
                   f.tenant_id as file_tenant_id,
                   f.storage_provider as file_storage_provider,
                   f.storage_bucket as file_storage_bucket,
                   f.storage_key as file_storage_key,
                   f.original_filename as file_original_filename,
                   f.mime_type as file_mime_type,
                   f.size_bytes as file_size_bytes,
                   f.sha256_hash as file_sha256_hash
            from activity_attachments aa
            join files f on f.id = aa.file_id
            where aa.activity_id = $1
            order by aa.created_at desc
          `,
          [activityId]
        );

        return result.rows.map(activityAttachmentFromRow);
      }, () =>
        (fallback.activityAttachments ?? []).filter(
          (attachment) => attachment.activityId === activityId
        )
      );
    },
    async saveActivityAttachment(attachment) {
      return withFallback(async () => {
        const storageProvider = attachment.file.storageProvider ?? "runtime";
        const storageBucket = attachment.file.storageBucket ?? null;
        const storageKey =
          attachment.file.storageKey ??
          `${storageProvider}/${attachment.activityId}/${attachment.file.id}`;
        const result = await pool.query<ActivityAttachmentRow>(
          `
            with upsert_file as (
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
              returning id
            ),
            upsert_attachment as (
              insert into activity_attachments (
                id, activity_id, file_id, attachment_type, caption,
                redaction_status, virus_scan_status, uploaded_by_user_id
              )
              select $12, $13, upsert_file.id, $14, $15, $16, $10, $17
              from upsert_file
              on conflict (id) do update set
                attachment_type = excluded.attachment_type,
                caption = excluded.caption,
                redaction_status = excluded.redaction_status,
                virus_scan_status = excluded.virus_scan_status,
                uploaded_by_user_id = excluded.uploaded_by_user_id,
                updated_at = now()
              returning id, activity_id, file_id, attachment_type, caption,
                        redaction_status, virus_scan_status, uploaded_by_user_id,
                        created_at
            )
            select aa.id, aa.activity_id, aa.file_id, aa.attachment_type,
                   aa.caption, aa.redaction_status, aa.virus_scan_status,
                   aa.uploaded_by_user_id, aa.created_at,
                   f.tenant_id as file_tenant_id,
                   f.storage_provider as file_storage_provider,
                   f.storage_bucket as file_storage_bucket,
                   f.storage_key as file_storage_key,
                   f.original_filename as file_original_filename,
                   f.mime_type as file_mime_type,
                   f.size_bytes as file_size_bytes,
                   f.sha256_hash as file_sha256_hash
            from upsert_attachment aa
            join files f on f.id = aa.file_id
          `,
          [
            attachment.file.id,
            attachment.file.tenantId,
            storageProvider,
            storageBucket,
            storageKey,
            attachment.file.originalFilename,
            attachment.file.mimeType,
            attachment.file.sizeBytes,
            attachment.file.sha256Hash,
            attachment.virusScanStatus,
            attachment.uploadedByUserId,
            attachment.id,
            attachment.activityId,
            attachment.attachmentType,
            attachment.caption ?? null,
            attachment.redactionStatus,
            attachment.uploadedByUserId
          ]
        );

        return activityAttachmentFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.activityAttachments, attachment);
        return attachment;
      });
    },
    async getFileContent(fileId) {
      return withFallback(
        async () => {
          if (!objectStorage) {
            throw new Error("External file content storage is not configured.");
          }
          const result = await pool.query<FileContentRow>(
            `
              select id, tenant_id, storage_provider, storage_bucket, storage_key,
                     original_filename, mime_type, size_bytes, sha256_hash, created_at
              from files
              where id = $1
              limit 1
            `,
            [fileId]
          );
          const row = result.rows[0];
          if (!row) return undefined;
          if (row.storage_provider === "runtime") {
            throw new Error("Runtime file content storage is not configured for PostgreSQL.");
          }
          return objectStorage.getObject(fileContentDescriptorFromRow(row));
        },
        () =>
          (fallback.fileContents ?? []).find(
            (content) => content.fileId === fileId
          )
      );
    },
    async saveFileContent(content) {
      return withFallback(
        async () => {
          if (!objectStorage || content.storageProvider === "runtime") {
            throw new Error("External file content storage is not configured.");
          }
          await objectStorage.putObject(content);
          return content;
        },
        () => {
          upsertByFileId(fallback.fileContents, content);
          return content;
        }
      );
    },
    async listActivityComments(activityId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityCommentRow>(
          `
            select id, activity_id, author_user_id, comment_text, visibility,
                   parent_comment_id, submitted_at
            from activity_comments
            where activity_id = $1
            order by submitted_at desc
          `,
          [activityId]
        );

        return result.rows.map(activityCommentFromRow);
      }, () =>
        (fallback.activityComments ?? []).filter(
          (comment) => comment.activityId === activityId
        )
      );
    },
    async saveActivityComment(comment) {
      return withFallback(async () => {
        const result = await pool.query<ActivityCommentRow>(
          `
            insert into activity_comments (
              id, activity_id, author_user_id, comment_text, visibility,
              parent_comment_id, submitted_at
            )
            values ($1, $2, $3, $4, $5, $6, $7)
            on conflict (id) do update set
              comment_text = excluded.comment_text,
              visibility = excluded.visibility,
              parent_comment_id = excluded.parent_comment_id,
              submitted_at = excluded.submitted_at,
              updated_at = now()
            returning id, activity_id, author_user_id, comment_text, visibility,
                      parent_comment_id, submitted_at
          `,
          [
            comment.id,
            comment.activityId,
            comment.authorUserId,
            comment.commentText,
            comment.visibility,
            comment.parentCommentId ?? null,
            comment.submittedAt
          ]
        );

        return activityCommentFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.activityComments, comment);
        return comment;
      });
    },
    async listActivityRevisions(activityId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityRevisionRow>(
          `
            select id, activity_id, revision_number, changed_by_user_id,
                   change_type, before_jsonb, after_jsonb, change_reason,
                   created_at, metadata_jsonb
            from activity_revisions
            where activity_id = $1
            order by revision_number desc
          `,
          [activityId]
        );

        return result.rows.map(activityRevisionFromRow);
      }, () =>
        (fallback.activityRevisions ?? [])
          .filter((revision) => revision.activityId === activityId)
          .sort((left, right) => right.revisionNumber - left.revisionNumber)
      );
    },
    async saveActivityRevision(revision) {
      return withFallback(async () => {
        const result = await pool.query<ActivityRevisionRow>(
          `
            insert into activity_revisions (
              id, activity_id, revision_number, changed_by_user_id,
              change_type, before_jsonb, after_jsonb, change_reason,
              created_at, metadata_jsonb
            )
            values ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8, $9::timestamptz, $10::jsonb)
            on conflict (activity_id, revision_number) do update set
              changed_by_user_id = excluded.changed_by_user_id,
              change_type = excluded.change_type,
              before_jsonb = excluded.before_jsonb,
              after_jsonb = excluded.after_jsonb,
              change_reason = excluded.change_reason,
              created_at = excluded.created_at,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, activity_id, revision_number, changed_by_user_id,
                      change_type, before_jsonb, after_jsonb, change_reason,
                      created_at, metadata_jsonb
          `,
          [
            revision.id,
            revision.activityId,
            revision.revisionNumber,
            revision.changedByUserId,
            revision.changeType,
            revision.before,
            revision.after,
            revision.changeReason ?? null,
            revision.createdAt,
            revision.metadata,
          ]
        );

        return activityRevisionFromRow(result.rows[0]);
      }, () => {
        upsertActivityRevision(fallback.activityRevisions, revision);
        return revision;
      });
    },
    async listActivityCurriculumMappings(activityId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityCurriculumMappingRow>(
          `
            select id, activity_id, curriculum_node_id, portfolio_id,
                   curriculum_version_id, mapping_source, confidence,
                   mapped_by_user_id, verified_by_user_id, verified_at,
                   status, notes, metadata_jsonb
            from activity_curriculum_mappings
            where activity_id = $1
            order by curriculum_node_id
          `,
          [activityId]
        );

        return result.rows.map(activityCurriculumMappingFromRow);
      }, () =>
        (fallback.activityCurriculumMappings ?? [])
          .filter((mapping) => mapping.activityId === activityId)
          .sort((left, right) =>
            left.curriculumNodeId.localeCompare(right.curriculumNodeId)
          )
      );
    },
    async saveActivityCurriculumMapping(mapping) {
      return withFallback(async () => {
        const result = await pool.query<ActivityCurriculumMappingRow>(
          `
            insert into activity_curriculum_mappings (
              id, activity_id, curriculum_node_id, portfolio_id,
              curriculum_version_id, mapping_source, confidence,
              mapped_by_user_id, verified_by_user_id, verified_at,
              status, notes, metadata_jsonb
            )
            values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::timestamptz, $11, $12, $13::jsonb)
            on conflict (activity_id, curriculum_node_id) do update set
              portfolio_id = excluded.portfolio_id,
              curriculum_version_id = excluded.curriculum_version_id,
              mapping_source = excluded.mapping_source,
              confidence = excluded.confidence,
              mapped_by_user_id = excluded.mapped_by_user_id,
              verified_by_user_id = excluded.verified_by_user_id,
              verified_at = excluded.verified_at,
              status = excluded.status,
              notes = excluded.notes,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, activity_id, curriculum_node_id, portfolio_id,
                      curriculum_version_id, mapping_source, confidence,
                      mapped_by_user_id, verified_by_user_id, verified_at,
                      status, notes, metadata_jsonb
          `,
          [
            mapping.id,
            mapping.activityId,
            mapping.curriculumNodeId,
            mapping.portfolioId,
            mapping.curriculumVersionId,
            mapping.mappingSource,
            mapping.confidence ?? null,
            mapping.mappedByUserId ?? null,
            mapping.verifiedByUserId ?? null,
            mapping.verifiedAt ?? null,
            mapping.status,
            mapping.notes ?? null,
            mapping.metadata,
          ]
        );

        return activityCurriculumMappingFromRow(result.rows[0]);
      }, () => {
        upsertActivityCurriculumMapping(
          fallback.activityCurriculumMappings,
          mapping
        );
        return mapping;
      });
    },
    async listActivityFlags(activityId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityFlagRow>(
          `
            select id, activity_id, flag_type, severity, raised_by_user_id,
                   source_type, status, resolved_by_user_id, resolved_at,
                   created_at
            from activity_flags
            where activity_id = $1
            order by created_at desc
          `,
          [activityId]
        );

        return result.rows.map(activityFlagFromRow);
      }, () =>
        (fallback.activityFlags ?? []).filter((flag) => flag.activityId === activityId)
      );
    },
    async saveActivityFlag(flag) {
      return withFallback(async () => {
        const result = await pool.query<ActivityFlagRow>(
          `
            insert into activity_flags (
              id, activity_id, flag_type, severity, raised_by_user_id,
              source_type, status, resolved_by_user_id, resolved_at
            )
            values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            on conflict (id) do update set
              flag_type = excluded.flag_type,
              severity = excluded.severity,
              raised_by_user_id = excluded.raised_by_user_id,
              source_type = excluded.source_type,
              status = excluded.status,
              resolved_by_user_id = excluded.resolved_by_user_id,
              resolved_at = excluded.resolved_at,
              updated_at = now()
            returning id, activity_id, flag_type, severity, raised_by_user_id,
                      source_type, status, resolved_by_user_id, resolved_at,
                      created_at
          `,
          [
            flag.id,
            flag.activityId,
            flag.flagType,
            flag.severity,
            flag.raisedByUserId ?? null,
            flag.sourceType,
            flag.status,
            flag.resolvedByUserId ?? null,
            flag.resolvedAt ?? null
          ]
        );

        return activityFlagFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.activityFlags, flag);
        return flag;
      });
    },
    async listActivityLinks(activityId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityLinkRow>(
          `
            select id, source_activity_id, target_activity_id, link_type,
                   created_by_user_id, created_at
            from activity_links
            where source_activity_id = $1 or target_activity_id = $1
            order by created_at desc
          `,
          [activityId]
        );

        return result.rows.map(activityLinkFromRow);
      }, () =>
        (fallback.activityLinks ?? []).filter(
          (link) =>
            link.sourceActivityId === activityId ||
            link.targetActivityId === activityId
        )
      );
    },
    async saveActivityLink(link) {
      return withFallback(async () => {
        const result = await pool.query<ActivityLinkRow>(
          `
            insert into activity_links (
              id, source_activity_id, target_activity_id, link_type,
              created_by_user_id
            )
            values ($1, $2, $3, $4, $5)
            on conflict (id) do update set
              source_activity_id = excluded.source_activity_id,
              target_activity_id = excluded.target_activity_id,
              link_type = excluded.link_type,
              created_by_user_id = excluded.created_by_user_id,
              updated_at = now()
            returning id, source_activity_id, target_activity_id, link_type,
                      created_by_user_id, created_at
          `,
          [
            link.id,
            link.sourceActivityId,
            link.targetActivityId,
            link.linkType,
            link.createdByUserId ?? null
          ]
        );

        return activityLinkFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.activityLinks, link);
        return link;
      });
    },
    async listTags(tenantId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityTagRow>(
          `
            select id, tenant_id, name, tag_type, colour_key,
                   created_by_user_id, status
            from tags
            where tenant_id = $1 and status <> 'archived'
            order by name
          `,
          [tenantId]
        );
        return result.rows.map(activityTagFromRow);
      }, () =>
        (fallback.tags ?? []).filter(
          (tag) => tag.tenantId === tenantId && tag.status !== "archived"
        )
      );
    },
    async saveTag(tag) {
      return withFallback(async () => {
        const result = await pool.query<ActivityTagRow>(
          `
            insert into tags (
              id, tenant_id, name, tag_type, colour_key, created_by_user_id, status
            )
            values ($1, $2, $3, $4, $5, $6, $7)
            on conflict (id) do update set
              name = excluded.name,
              tag_type = excluded.tag_type,
              colour_key = excluded.colour_key,
              status = excluded.status,
              updated_at = now()
            returning id, tenant_id, name, tag_type, colour_key,
                      created_by_user_id, status
          `,
          [
            tag.id,
            tag.tenantId,
            tag.name,
            tag.tagType,
            tag.colourKey ?? null,
            tag.createdByUserId ?? null,
            tag.status
          ]
        );
        return activityTagFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.tags, tag);
        return tag;
      });
    },
    async listActivityTagAssignments(activityId) {
      return withFallback(async () => {
        const result = await pool.query<ActivityTagAssignmentRow>(
          `
            select id, activity_id, tag_id, tagged_by_user_id, source_type,
                   created_at
            from activity_tags
            where activity_id = $1
            order by created_at desc
          `,
          [activityId]
        );
        return result.rows.map(activityTagAssignmentFromRow);
      }, () =>
        (fallback.activityTagAssignments ?? []).filter(
          (assignment) => assignment.activityId === activityId
        )
      );
    },
    async saveActivityTagAssignment(assignment) {
      return withFallback(async () => {
        const result = await pool.query<ActivityTagAssignmentRow>(
          `
            insert into activity_tags (
              id, activity_id, tag_id, tagged_by_user_id, source_type
            )
            values ($1, $2, $3, $4, $5)
            on conflict (activity_id, tag_id) do update set
              tagged_by_user_id = excluded.tagged_by_user_id,
              source_type = excluded.source_type,
              updated_at = now()
            returning id, activity_id, tag_id, tagged_by_user_id, source_type,
                      created_at
          `,
          [
            assignment.id,
            assignment.activityId,
            assignment.tagId,
            assignment.taggedByUserId ?? null,
            assignment.sourceType
          ]
        );
        return activityTagAssignmentFromRow(result.rows[0]);
      }, () => {
        upsertActivityTagAssignment(fallback.activityTagAssignments, assignment);
        return assignment;
      });
    },
    async listCaseLogSafetyChecks(caseLogActivityId) {
      return withFallback(async () => {
        const result = await pool.query<CaseLogSafetyCheckRow>(
          `
            select id, case_log_activity_id, check_type, result, findings_jsonb,
                   checked_by_user_id, checked_at
            from case_log_safety_checks
            where case_log_activity_id = $1
            order by checked_at desc
          `,
          [caseLogActivityId]
        );
        return result.rows.map(caseLogSafetyCheckFromRow);
      }, () =>
        (fallback.caseLogSafetyChecks ?? [])
          .filter((check) => check.caseLogActivityId === caseLogActivityId)
          .sort((left, right) => right.checkedAt.localeCompare(left.checkedAt))
      );
    },
    async saveCaseLogSafetyCheck(check) {
      return withFallback(async () => {
        const result = await pool.query<CaseLogSafetyCheckRow>(
          `
            insert into case_log_safety_checks (
              id, case_log_id, case_log_activity_id, check_type, result,
              findings_jsonb, checked_by_user_id, checked_at
            )
            values (
              $1,
              (select id from case_logs where activity_id = $2 limit 1),
              $2, $3, $4, $5, $6, $7
            )
            on conflict (id) do update set
              case_log_id = excluded.case_log_id,
              result = excluded.result,
              findings_jsonb = excluded.findings_jsonb,
              checked_by_user_id = excluded.checked_by_user_id,
              checked_at = excluded.checked_at,
              updated_at = now()
            returning id, case_log_activity_id, check_type, result, findings_jsonb,
                      checked_by_user_id, checked_at
          `,
          [
            check.id,
            check.caseLogActivityId,
            check.checkType,
            check.result,
            check.findings,
            check.checkedByUserId ?? null,
            check.checkedAt
          ]
        );
        return caseLogSafetyCheckFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.caseLogSafetyChecks, check);
        return check;
      });
    },
    async updateActivityRedactionStatus(activityId, redactionStatus) {
      return withFallback(async () => {
        const result = await pool.query<ActivityRow>(
          `
            update activities
            set redaction_status = $2, updated_at = now()
            where id = $1
            returning id, tenant_id, portfolio_id, activity_template_version_id,
                      folder_id, training_stage_id, review_period_id,
                      placement_id, creator_user_id, owner_user_id,
                      activity_type, title, occurred_on, summary, body_jsonb,
                      visibility, submission_status, redaction_status,
                      source_type, source_system, source_reference,
                      metadata_jsonb
          `,
          [activityId, redactionStatus]
        );
        return result.rows[0] ? activityFromRow(result.rows[0]) : undefined;
      }, () => updateMemoryActivityRedactionStatus(fallback, activityId, redactionStatus));
    },
    async listPdpItems(portfolioId) {
      return withFallback(async () => {
        const result = await pool.query<PdpItemRow>(
          `
            select id, portfolio_id, placement_id, review_period_id, title,
                   learning_need, objective, action_plan, success_criteria,
                   target_date, priority, status, created_by_user_id,
                   reviewed_by_user_id, achieved_at, metadata_jsonb
            from pdp_items
            where portfolio_id = $1
            order by created_at desc
          `,
          [portfolioId]
        );
        return result.rows.length > 0
          ? result.rows.map(pdpItemFromRow)
          : fallback.pdpItems ?? [];
      }, () => (portfolioId === fallback.portfolio.id || portfolioId === "demo" ? fallback.pdpItems ?? [] : []));
    },
    async savePdpItem(item) {
      return withFallback(async () => {
        const result = await pool.query<PdpItemRow>(
          `
            insert into pdp_items (
              id, portfolio_id, placement_id, review_period_id, title,
              learning_need, objective, action_plan, success_criteria,
              target_date, priority, status, created_by_user_id,
              reviewed_by_user_id, achieved_at,
              metadata_jsonb
            )
            values (
              $1, $2, $3::uuid, $4::uuid, $5, $6, $7, $8, $9,
              $10::date, $11, $12, $13, $14, $15::timestamptz, $16::jsonb
            )
            on conflict (id) do update set
              placement_id = excluded.placement_id,
              review_period_id = excluded.review_period_id,
              title = excluded.title,
              learning_need = excluded.learning_need,
              objective = excluded.objective,
              action_plan = excluded.action_plan,
              success_criteria = excluded.success_criteria,
              target_date = excluded.target_date,
              priority = excluded.priority,
              status = excluded.status,
              reviewed_by_user_id = excluded.reviewed_by_user_id,
              achieved_at = excluded.achieved_at,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, portfolio_id, placement_id, review_period_id, title,
                      learning_need, objective, action_plan, success_criteria,
                      target_date, priority, status, created_by_user_id,
                      reviewed_by_user_id, achieved_at, metadata_jsonb
          `,
          [
            item.id,
            item.portfolioId,
            item.placementId ?? null,
            item.reviewPeriodId ?? null,
            item.title,
            item.learningNeed ?? null,
            item.objective,
            item.actionPlan ?? null,
            item.successCriteria ?? null,
            item.targetDate ?? null,
            item.priority,
            item.status,
            item.createdByUserId ?? fallback.portfolio.ownerUserId,
            item.reviewedByUserId ?? null,
            item.achievedAt ?? null,
            {
              curriculumNodeIds: item.curriculumNodeIds,
              evidenceActivityIds: item.evidenceActivityIds,
              sourceType: item.sourceType,
              sourceId: item.sourceId
            }
          ]
        );
        return pdpItemFromRow(result.rows[0]);
      }, () => createMemoryPdpSave(fallback, item));
    },
    async listPdpEvidenceLinks(pdpItemId) {
      return withFallback(async () => {
        const result = await pool.query<PdpEvidenceLinkRow>(
          `
            select id, pdp_item_id, activity_id, link_reason, linked_by_user_id
            from pdp_evidence_links
            where pdp_item_id = $1
            order by created_at desc
          `,
          [pdpItemId]
        );
        return result.rows.map(pdpEvidenceLinkFromRow);
      }, () =>
        (fallback.pdpEvidenceLinks ?? [])
          .filter((link) => link.pdpItemId === pdpItemId)
          .sort((left, right) => left.activityId.localeCompare(right.activityId))
      );
    },
    async savePdpEvidenceLink(link) {
      return withFallback(async () => {
        const result = await pool.query<PdpEvidenceLinkRow>(
          `
            insert into pdp_evidence_links (
              id, pdp_item_id, activity_id, link_reason, linked_by_user_id, metadata_jsonb
            )
            values ($1, $2, $3, $4, $5, $6::jsonb)
            on conflict (pdp_item_id, activity_id) do update set
              link_reason = excluded.link_reason,
              linked_by_user_id = excluded.linked_by_user_id,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, pdp_item_id, activity_id, link_reason, linked_by_user_id
          `,
          [
            link.id,
            link.pdpItemId,
            link.activityId,
            link.linkReason ?? null,
            link.linkedByUserId ?? null,
            {},
          ]
        );
        return pdpEvidenceLinkFromRow(result.rows[0]);
      }, () => {
        upsertPdpEvidenceLink(fallback.pdpEvidenceLinks, link);
        return link;
      });
    },
    async listPdpCurriculumMappings(pdpItemId) {
      return withFallback(async () => {
        const result = await pool.query<PdpCurriculumMappingRow>(
          `
            select id, pdp_item_id, curriculum_node_id, mapped_by_user_id,
                   status, metadata_jsonb
            from pdp_curriculum_mappings
            where pdp_item_id = $1
            order by curriculum_node_id
          `,
          [pdpItemId]
        );
        return result.rows.map(pdpCurriculumMappingFromRow);
      }, () =>
        (fallback.pdpCurriculumMappings ?? [])
          .filter((mapping) => mapping.pdpItemId === pdpItemId)
          .sort((left, right) =>
            left.curriculumNodeId.localeCompare(right.curriculumNodeId)
          )
      );
    },
    async savePdpCurriculumMapping(mapping) {
      return withFallback(async () => {
        const result = await pool.query<PdpCurriculumMappingRow>(
          `
            insert into pdp_curriculum_mappings (
              id, pdp_item_id, curriculum_node_id, mapped_by_user_id,
              status, metadata_jsonb
            )
            values ($1, $2, $3, $4, $5, $6::jsonb)
            on conflict (pdp_item_id, curriculum_node_id) do update set
              mapped_by_user_id = excluded.mapped_by_user_id,
              status = excluded.status,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, pdp_item_id, curriculum_node_id, mapped_by_user_id,
                      status, metadata_jsonb
          `,
          [
            mapping.id,
            mapping.pdpItemId,
            mapping.curriculumNodeId,
            mapping.mappedByUserId ?? null,
            mapping.status,
            mapping.metadata,
          ]
        );
        return pdpCurriculumMappingFromRow(result.rows[0]);
      }, () => {
        upsertPdpCurriculumMapping(fallback.pdpCurriculumMappings, mapping);
        return mapping;
      });
    },
    async listCoverageSnapshots(portfolioId) {
      return withFallback(async () => {
        const result = await pool.query<CoverageSnapshotRow>(
          `
            select id, portfolio_id, curriculum_version_id, review_period_id,
                   generated_at, coverage_jsonb, generated_by, metadata_jsonb
            from coverage_snapshots
            where portfolio_id = $1
            order by generated_at desc
          `,
          [portfolioId]
        );
        return result.rows.map(coverageSnapshotFromRow);
      }, () =>
        portfolioId === fallback.portfolio.id || portfolioId === "demo"
          ? (fallback.coverageSnapshots ?? []).sort((left, right) =>
              right.generatedAt.localeCompare(left.generatedAt)
            )
          : []
      );
    },
    async saveCoverageSnapshot(snapshot) {
      return withFallback(async () => {
        const result = await pool.query<CoverageSnapshotRow>(
          `
            insert into coverage_snapshots (
              id, portfolio_id, curriculum_version_id, review_period_id,
              generated_at, coverage_jsonb, generated_by, metadata_jsonb
            )
            values ($1, $2, $3, $4::uuid, $5::timestamptz, $6::jsonb, $7, $8::jsonb)
            on conflict (id) do update set
              review_period_id = excluded.review_period_id,
              generated_at = excluded.generated_at,
              coverage_jsonb = excluded.coverage_jsonb,
              generated_by = excluded.generated_by,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, portfolio_id, curriculum_version_id, review_period_id,
                      generated_at, coverage_jsonb, generated_by, metadata_jsonb
          `,
          [
            snapshot.id,
            snapshot.portfolioId,
            snapshot.curriculumVersionId,
            snapshot.reviewPeriodId ?? null,
            snapshot.generatedAt,
            snapshot.coverage,
            snapshot.generatedBy,
            snapshot.metadata,
          ]
        );
        return coverageSnapshotFromRow(result.rows[0]);
      }, () => {
        upsertById(fallback.coverageSnapshots, snapshot);
        return snapshot;
      });
    },
    async listPdpActions(pdpItemId) {
      return withFallback(async () => {
        const result = await pool.query<PdpActionRow>(
          `
            select id, pdp_item_id, title, description, due_date, assigned_to_user_id, status, metadata_jsonb
            from pdp_actions
            where pdp_item_id = $1
            order by created_at desc
          `,
          [pdpItemId]
        );
        return result.rows.map(pdpActionFromRow);
      }, () => (fallback.pdpActions ?? []).filter((action) => action.pdpItemId === pdpItemId));
    },
    async savePdpAction(action) {
      return withFallback(async () => {
        const result = await pool.query<PdpActionRow>(
          `
            insert into pdp_actions (
              id, pdp_item_id, title, description, due_date, assigned_to_user_id, status, metadata_jsonb
            )
            values ($1, $2, $3, $4, $5::date, $6, $7, $8::jsonb)
            on conflict (id) do update set
              title = excluded.title,
              description = excluded.description,
              due_date = excluded.due_date,
              assigned_to_user_id = excluded.assigned_to_user_id,
              status = excluded.status,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
            returning id, pdp_item_id, title, description, due_date, assigned_to_user_id, status, metadata_jsonb
          `,
          [
            action.id,
            action.pdpItemId,
            action.title,
            action.description ?? null,
            action.dueDate ?? null,
            action.assignedToUserId ?? null,
            action.status,
            {
              sourceType: action.sourceType,
              sourceId: action.sourceId
            }
          ]
        );
        return pdpActionFromRow(result.rows[0]);
      }, () => createMemoryPdpActionSave(fallback, action));
    },
    async listPdpReviews(pdpItemId) {
      return withFallback(async () => {
        const result = await pool.query<PdpReviewRow>(
          `
            select id, pdp_item_id, reviewer_user_id, review_date, comment, outcome, created_at
            from pdp_reviews
            where pdp_item_id = $1
            order by created_at desc
          `,
          [pdpItemId]
        );
        return result.rows.map(pdpReviewFromRow);
      }, () => (fallback.pdpReviews ?? []).filter((review) => review.pdpItemId === pdpItemId));
    },
    async savePdpReview(review) {
      return withFallback(async () => {
        const result = await pool.query<PdpReviewRow>(
          `
            insert into pdp_reviews (
              id, pdp_item_id, reviewer_user_id, review_date, comment, outcome, created_at
            )
            values ($1, $2, $3, $4, $5, $6, $7::timestamptz)
            on conflict (id) do update set
              review_date = excluded.review_date,
              comment = excluded.comment,
              outcome = excluded.outcome,
              updated_at = now()
            returning id, pdp_item_id, reviewer_user_id, review_date, comment, outcome, created_at
          `,
          [
            review.id,
            review.pdpItemId,
            review.reviewerUserId,
            review.reviewDate,
            review.comment,
            review.outcome,
            review.createdAt
          ]
        );
        return pdpReviewFromRow(result.rows[0]);
      }, () => createMemoryPdpReviewSave(fallback, review));
    },
    async close() {
      await pool.end();
    }
  };
}

async function withFallback<T>(operation: () => Promise<T>, fallback: () => T | Promise<T>) {
  try {
    return await operation();
  } catch {
    return fallback();
  }
}

function createMemorySave(fallback: { activities: Activity[] }, activity: Activity) {
  upsertById(fallback.activities, activity);
  return activity;
}

async function upsertCaseLogForActivity(pool: QueryPool, activity: Activity) {
  const body = activity.body;
  const deidentifiedConfirmed = body.deidentifiedConfirmed === true;
  await pool.query(
    `
      insert into case_logs (
        activity_id, portfolio_id, case_date, case_date_precision, specialty,
        setting, patient_age_band, patient_gender_code, clinical_theme,
        diagnosis_category, procedure_category, complexity_level, trainee_role,
        reflection_summary, deidentified_confirmed, deidentified_by_user_id,
        deidentified_at, metadata_jsonb
      )
      values (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, case when $15 then now() else null end, $17
      )
      on conflict (activity_id) do update set
        portfolio_id = excluded.portfolio_id,
        case_date = excluded.case_date,
        case_date_precision = excluded.case_date_precision,
        specialty = excluded.specialty,
        setting = excluded.setting,
        patient_age_band = excluded.patient_age_band,
        patient_gender_code = excluded.patient_gender_code,
        clinical_theme = excluded.clinical_theme,
        diagnosis_category = excluded.diagnosis_category,
        procedure_category = excluded.procedure_category,
        complexity_level = excluded.complexity_level,
        trainee_role = excluded.trainee_role,
        reflection_summary = excluded.reflection_summary,
        deidentified_confirmed = excluded.deidentified_confirmed,
        deidentified_by_user_id = excluded.deidentified_by_user_id,
        deidentified_at = case
          when excluded.deidentified_confirmed then coalesce(case_logs.deidentified_at, now())
          else null
        end,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
    `,
    [
      activity.id,
      activity.portfolioId,
      caseLogDateValue(body.caseDate),
      caseLogDatePrecisionValue(body.caseDatePrecision),
      stringValue(body.specialty) ?? null,
      stringValue(body.setting) ?? null,
      stringValue(body.patientAgeBand) ?? null,
      stringValue(body.patientGenderCode) ?? null,
      stringValue(body.clinicalTheme) ?? null,
      stringValue(body.diagnosisCategory) ?? null,
      stringValue(body.procedureCategory) ?? null,
      stringValue(body.complexityLevel) ?? null,
      stringValue(body.traineeRole) ?? null,
      stringValue(body.reflectionSummary) ?? null,
      deidentifiedConfirmed,
      deidentifiedConfirmed ? activity.creatorUserId : null,
      { source: "activity_body" },
    ]
  );
}

function updateMemoryActivityRedactionStatus(
  fallback: { activities: Activity[] },
  activityId: string,
  redactionStatus: ActivityRedactionStatus
) {
  const activity = fallback.activities.find((current) => current.id === activityId);
  if (!activity) return undefined;
  activity.redactionStatus = redactionStatus;
  return activity;
}

function createMemoryPdpSave(fallback: { pdpItems?: PdpItem[] }, item: PdpItem) {
  upsertById(fallback.pdpItems, item);
  return item;
}

function createMemoryPdpActionSave(fallback: { pdpActions?: PdpAction[] }, action: PdpAction) {
  upsertById(fallback.pdpActions, action);
  return action;
}

function createMemoryPdpReviewSave(fallback: { pdpReviews?: PdpReview[] }, review: PdpReview) {
  upsertById(fallback.pdpReviews, review);
  return review;
}

function upsertById<T extends { id: string }>(items: T[] | undefined, item: T) {
  if (!items) return;
  const index = items.findIndex((current) => current.id === item.id);
  if (index === -1) items.unshift(item);
  else items[index] = item;
}

function upsertActivityTagAssignment(
  items: ActivityTagAssignment[] | undefined,
  item: ActivityTagAssignment
) {
  if (!items) return;
  const index = items.findIndex(
    (current) =>
      current.activityId === item.activityId && current.tagId === item.tagId
  );
  if (index === -1) items.unshift(item);
  else items[index] = { ...item, id: items[index].id };
}

function upsertActivityRevision(
  items: ActivityRevision[] | undefined,
  item: ActivityRevision
) {
  if (!items) return;
  const index = items.findIndex(
    (current) =>
      current.activityId === item.activityId &&
      current.revisionNumber === item.revisionNumber
  );
  if (index === -1) items.unshift(item);
  else items[index] = { ...item, id: items[index].id };
}

function upsertActivityCurriculumMapping(
  items: ActivityCurriculumMapping[] | undefined,
  item: ActivityCurriculumMapping
) {
  if (!items) return;
  const index = items.findIndex(
    (current) =>
      current.activityId === item.activityId &&
      current.curriculumNodeId === item.curriculumNodeId
  );
  if (index === -1) items.unshift(item);
  else items[index] = { ...item, id: items[index].id };
}

function upsertPdpCurriculumMapping(
  items: PdpCurriculumMapping[] | undefined,
  item: PdpCurriculumMapping
) {
  if (!items) return;
  const index = items.findIndex(
    (current) =>
      current.pdpItemId === item.pdpItemId &&
      current.curriculumNodeId === item.curriculumNodeId
  );
  if (index === -1) items.unshift(item);
  else items[index] = { ...item, id: items[index].id };
}

function upsertPdpEvidenceLink(
  items: PdpEvidenceLink[] | undefined,
  item: PdpEvidenceLink
) {
  if (!items) return;
  const index = items.findIndex(
    (current) =>
      current.pdpItemId === item.pdpItemId &&
      current.activityId === item.activityId
  );
  if (index === -1) items.unshift(item);
  else items[index] = { ...item, id: items[index].id };
}

function upsertByFileId<T extends { fileId: string }>(items: T[] | undefined, item: T) {
  if (!items) return;
  const index = items.findIndex((current) => current.fileId === item.fileId);
  if (index === -1) items.unshift(item);
  else items[index] = item;
}

type PortfolioRow = {
  id: string;
  tenant_id: string;
  portfolio_type_id: string | null;
  portfolio_type_version_id: string | null;
  owner_user_id: string;
  programme_id: string | null;
  programme_version_id: string | null;
  cohort_id: string | null;
  title: string;
  training_start_date: string | Date | null;
  expected_completion_date: string | Date | null;
  actual_completion_date: string | Date | null;
  portfolio_status: string;
  visibility_status: string;
  current_training_level: string | null;
  current_curriculum_version_id: string | null;
};

type PortfolioTypeRow = {
  id: string;
  tenant_id: string;
  name: string;
  description: string | null;
  owner_role_key: string;
  default_curriculum_framework_id: string | null;
  default_form_pack_id: string | null;
  owner_organisation_id: string | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type PortfolioTypeVersionRow = {
  id: string;
  portfolio_type_id: string;
  version_label: string;
  effective_from: string | Date | null;
  effective_to: string | Date | null;
  default_layout_jsonb: Record<string, unknown> | null;
  default_folder_rules_jsonb: Record<string, unknown> | null;
  default_activity_templates_jsonb: Record<string, unknown> | null;
  default_permissions_jsonb: Record<string, unknown> | null;
  schema_jsonb: Record<string, unknown> | null;
  publication_status: string;
  published_at: string | Date | null;
  published_by_user_id: string | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type ActivityTemplateRow = {
  id: string;
  tenant_id: string;
  portfolio_type_id: string | null;
  name: string;
  activity_type: string;
  description: string | null;
  icon_key: string | null;
  owner_organisation_id: string | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type ActivityTemplateVersionRow = {
  id: string;
  activity_template_id: string;
  version_label: string;
  effective_from: string | Date | null;
  effective_to: string | Date | null;
  schema_jsonb: Record<string, unknown> | null;
  publication_status: string;
  published_at: string | Date | null;
  published_by_user_id: string | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type ActivityTemplateVisibilityRuleRow = {
  id: string;
  activity_template_version_id: string;
  role_key: string;
  can_create: boolean;
  can_view: boolean;
  can_edit_before_submit: boolean;
  can_comment: boolean;
  can_map_to_curriculum: boolean;
  constraints_jsonb: Record<string, unknown> | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type ActivityRow = {
  id: string;
  tenant_id: string;
  portfolio_id: string;
  activity_template_version_id: string | null;
  folder_id: string | null;
  training_stage_id: string | null;
  review_period_id: string | null;
  placement_id: string | null;
  creator_user_id: string;
  owner_user_id: string;
  activity_type: string;
  title: string;
  occurred_on: string | Date | null;
  summary: string | null;
  body_jsonb: Record<string, unknown>;
  visibility: string;
  submission_status: string;
  redaction_status: string;
  source_type: string;
  source_system: string | null;
  source_reference: string | null;
  metadata_jsonb: Record<string, unknown>;
  case_log_case_date?: string | Date | null;
  case_log_case_date_precision?: string | null;
  case_log_specialty?: string | null;
  case_log_setting?: string | null;
  case_log_patient_age_band?: string | null;
  case_log_patient_gender_code?: string | null;
  case_log_clinical_theme?: string | null;
  case_log_diagnosis_category?: string | null;
  case_log_procedure_category?: string | null;
  case_log_complexity_level?: string | null;
  case_log_trainee_role?: string | null;
  case_log_reflection_summary?: string | null;
  case_log_deidentified_confirmed?: boolean | null;
};

type PortfolioSettingsRow = {
  id: string;
  portfolio_id: string;
  allow_supervisor_comments: boolean;
  allow_trainee_private_reflections: boolean;
  allow_external_assessors: boolean;
  require_ai_redaction_before_submit: boolean;
  require_supervisor_attestation_for_case_import: boolean;
  settings_jsonb: Record<string, unknown> | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type TrainingStageRow = {
  id: string;
  portfolio_id: string;
  curriculum_version_id: string | null;
  code: string;
  title: string;
  starts_on: string | Date | null;
  ends_on: string | Date | null;
  ltft_percent: number;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type PortfolioFolderRow = {
  id: string;
  portfolio_id: string;
  training_stage_id: string | null;
  parent_folder_id: string | null;
  folder_type: string;
  name: string;
  description: string | null;
  starts_on: string | Date | null;
  ends_on: string | Date | null;
  sort_order: number;
  included_in_reviews_by_default: boolean;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type ReviewPeriodRow = {
  id: string;
  portfolio_id: string;
  training_stage_id: string | null;
  folder_id: string | null;
  name: string;
  review_type: string;
  starts_on: string | Date | null;
  ends_on: string | Date | null;
  lock_status: string;
  locked_at: string | Date | null;
  locked_by_user_id: string | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type CareerEntryRow = {
  id: string;
  portfolio_id: string;
  entry_type: string;
  title: string;
  organisation_id: string | null;
  department_id: string | null;
  starts_on: string | Date | null;
  ends_on: string | Date | null;
  ltft_percent: number;
  description: string | null;
  verified_by_user_id: string | null;
  verified_at: string | Date | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type ActivityCommentRow = {
  id: string;
  activity_id: string;
  author_user_id: string;
  comment_text: string;
  visibility: string;
  parent_comment_id: string | null;
  submitted_at: string | Date;
};

type ActivityRevisionRow = {
  id: string;
  activity_id: string;
  revision_number: number;
  changed_by_user_id: string;
  change_type: string;
  before_jsonb: Record<string, unknown> | null;
  after_jsonb: Record<string, unknown> | null;
  change_reason: string | null;
  created_at: string | Date;
  metadata_jsonb: Record<string, unknown> | null;
};

type ActivityCurriculumMappingRow = {
  id: string;
  activity_id: string;
  curriculum_node_id: string;
  portfolio_id: string;
  curriculum_version_id: string;
  mapping_source: string;
  confidence: number | null;
  mapped_by_user_id: string | null;
  verified_by_user_id: string | null;
  verified_at: string | Date | null;
  status: string;
  notes: string | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type ActivityFlagRow = {
  id: string;
  activity_id: string;
  flag_type: string;
  severity: string;
  raised_by_user_id: string | null;
  source_type: string;
  status: string;
  resolved_by_user_id: string | null;
  resolved_at: string | Date | null;
  created_at: string | Date;
};

type ActivityLinkRow = {
  id: string;
  source_activity_id: string;
  target_activity_id: string;
  link_type: string;
  created_by_user_id: string | null;
  created_at: string | Date;
};

type ActivityTagRow = {
  id: string;
  tenant_id: string;
  name: string;
  tag_type: string;
  colour_key: string | null;
  created_by_user_id: string | null;
  status: string;
};

type ActivityTagAssignmentRow = {
  id: string;
  activity_id: string;
  tag_id: string;
  tagged_by_user_id: string | null;
  source_type: string;
  created_at: string | Date;
};

type CaseLogSafetyCheckRow = {
  id: string;
  case_log_activity_id: string;
  check_type: string;
  result: string;
  findings_jsonb: Record<string, unknown> | null;
  checked_by_user_id: string | null;
  checked_at: string | Date;
};

type ActivityAttachmentRow = {
  id: string;
  activity_id: string;
  file_id: string;
  attachment_type: string;
  caption: string | null;
  redaction_status: string;
  virus_scan_status: string;
  uploaded_by_user_id: string;
  created_at: string | Date;
  file_tenant_id: string;
  file_storage_provider: string;
  file_storage_bucket: string | null;
  file_storage_key: string;
  file_original_filename: string;
  file_mime_type: string;
  file_size_bytes: number;
  file_sha256_hash: string;
};

type FileContentRow = {
  id: string;
  tenant_id: string;
  storage_provider: string;
  storage_bucket: string | null;
  storage_key: string;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  sha256_hash: string;
  created_at: string | Date;
};

type PdpItemRow = {
  id: string;
  portfolio_id: string;
  placement_id: string | null;
  review_period_id: string | null;
  title: string;
  learning_need: string | null;
  objective: string;
  action_plan: string | null;
  success_criteria: string | null;
  target_date: string | Date | null;
  priority: string;
  status: string;
  created_by_user_id: string | null;
  reviewed_by_user_id: string | null;
  achieved_at: string | Date | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type PdpCurriculumMappingRow = {
  id: string;
  pdp_item_id: string;
  curriculum_node_id: string;
  mapped_by_user_id: string | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type CoverageSnapshotRow = {
  id: string;
  portfolio_id: string;
  curriculum_version_id: string;
  review_period_id: string | null;
  generated_at: string | Date;
  coverage_jsonb: CoverageSnapshotRecord["coverage"];
  generated_by: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type PdpReviewRow = {
  id: string;
  pdp_item_id: string;
  reviewer_user_id: string;
  review_date: string;
  comment: string | null;
  outcome: string;
  created_at: string | Date;
};

type PdpEvidenceLinkRow = {
  id: string;
  pdp_item_id: string;
  activity_id: string;
  link_reason: string | null;
  linked_by_user_id: string | null;
};

type PdpActionRow = {
  id: string;
  pdp_item_id: string;
  title: string;
  description: string | null;
  due_date: string | Date | null;
  assigned_to_user_id: string | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

function portfolioFromRow(row: PortfolioRow): Portfolio {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    portfolioTypeId: row.portfolio_type_id ?? undefined,
    portfolioTypeVersionId: row.portfolio_type_version_id ?? undefined,
    ownerUserId: row.owner_user_id,
    programmeId: row.programme_id ?? "",
    programmeVersionId: row.programme_version_id ?? undefined,
    cohortId: row.cohort_id ?? undefined,
    title: row.title,
    trainingStartDate: dateFromRow(row.training_start_date),
    expectedCompletionDate: dateFromRow(row.expected_completion_date),
    actualCompletionDate: dateFromRow(row.actual_completion_date),
    status: portfolioStatus(row.portfolio_status),
    visibility: portfolioVisibility(row.visibility_status),
    currentTrainingLevel: row.current_training_level ?? undefined,
    currentCurriculumVersionId: row.current_curriculum_version_id ?? undefined
  };
}

function portfolioTypeFromRow(row: PortfolioTypeRow): PortfolioType {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    description: row.description ?? undefined,
    ownerRoleKey: row.owner_role_key,
    defaultCurriculumFrameworkId:
      row.default_curriculum_framework_id ?? undefined,
    defaultFormPackId: row.default_form_pack_id ?? undefined,
    ownerOrganisationId: row.owner_organisation_id ?? undefined,
    status: recordStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function portfolioTypeVersionFromRow(
  row: PortfolioTypeVersionRow
): PortfolioTypeVersion {
  return {
    id: row.id,
    portfolioTypeId: row.portfolio_type_id,
    versionLabel: row.version_label,
    effectiveFrom: timestampFromRow(row.effective_from),
    effectiveTo: timestampFromRow(row.effective_to),
    defaultLayout: row.default_layout_jsonb ?? {},
    defaultFolderRules: row.default_folder_rules_jsonb ?? {},
    defaultActivityTemplates: row.default_activity_templates_jsonb ?? {},
    defaultPermissions: row.default_permissions_jsonb ?? {},
    schema: row.schema_jsonb ?? {},
    publicationStatus: portfolioTypeVersionPublicationStatus(
      row.publication_status
    ),
    publishedAt: timestampFromRow(row.published_at),
    publishedByUserId: row.published_by_user_id ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function activityTemplateFromRow(row: ActivityTemplateRow): ActivityTemplate {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    portfolioTypeId: row.portfolio_type_id ?? undefined,
    name: row.name,
    activityType: row.activity_type,
    description: row.description ?? undefined,
    iconKey: row.icon_key ?? undefined,
    ownerOrganisationId: row.owner_organisation_id ?? undefined,
    status: recordStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function activityTemplateVersionFromRow(
  row: ActivityTemplateVersionRow
): ActivityTemplateVersion {
  return {
    id: row.id,
    activityTemplateId: row.activity_template_id,
    versionLabel: row.version_label,
    effectiveFrom: timestampFromRow(row.effective_from),
    effectiveTo: timestampFromRow(row.effective_to),
    schema: row.schema_jsonb ?? {},
    publicationStatus: publicationStatus(row.publication_status),
    publishedAt: timestampFromRow(row.published_at),
    publishedByUserId: row.published_by_user_id ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function activityTemplateVisibilityRuleFromRow(
  row: ActivityTemplateVisibilityRuleRow
): ActivityTemplateVisibilityRule {
  return {
    id: row.id,
    activityTemplateVersionId: row.activity_template_version_id,
    roleKey: row.role_key,
    canCreate: row.can_create,
    canView: row.can_view,
    canEditBeforeSubmit: row.can_edit_before_submit,
    canComment: row.can_comment,
    canMapToCurriculum: row.can_map_to_curriculum,
    constraints: row.constraints_jsonb ?? {},
    status: recordStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function activityFromRow(row: ActivityRow): Activity {
  const metadata = row.metadata_jsonb ?? {};
  const body =
    row.activity_type === "case_log"
      ? caseLogBodyFromRow(row.body_jsonb, row)
      : row.body_jsonb;

  return {
    id: row.id,
    tenantId: row.tenant_id,
    portfolioId: row.portfolio_id,
    activityTemplateVersionId: row.activity_template_version_id ?? undefined,
    folderId: row.folder_id ?? undefined,
    trainingStageId: row.training_stage_id ?? undefined,
    reviewPeriodId: row.review_period_id ?? undefined,
    placementId: row.placement_id ?? undefined,
    creatorUserId: row.creator_user_id,
    ownerUserId: row.owner_user_id,
    activityType: row.activity_type,
    title: row.title,
    occurredOn: dateFromRow(row.occurred_on),
    summary: row.summary ?? undefined,
    body,
    visibility: activityVisibility(row.visibility),
    submissionStatus: activitySubmissionStatus(row.submission_status),
    redactionStatus: activityRedactionStatus(row.redaction_status),
    sourceType: row.source_type,
    sourceSystem: row.source_system ?? undefined,
    sourceReference: row.source_reference ?? undefined,
    tagIds: stringArray(metadata.tagIds),
    fileIds: stringArray(metadata.fileIds),
    curriculumNodeIds: stringArray(metadata.curriculumNodeIds)
  };
}

function portfolioSettingsFromRow(row: PortfolioSettingsRow): PortfolioSettings {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    allowSupervisorComments: row.allow_supervisor_comments,
    allowTraineePrivateReflections: row.allow_trainee_private_reflections,
    allowExternalAssessors: row.allow_external_assessors,
    requireAiRedactionBeforeSubmit: row.require_ai_redaction_before_submit,
    requireSupervisorAttestationForCaseImport:
      row.require_supervisor_attestation_for_case_import,
    settings: row.settings_jsonb ?? {},
    metadata: row.metadata_jsonb ?? {},
  };
}

function trainingStageFromRow(row: TrainingStageRow): TrainingStage {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    curriculumVersionId: row.curriculum_version_id ?? undefined,
    code: row.code,
    title: row.title,
    startsOn: dateFromRow(row.starts_on),
    endsOn: dateFromRow(row.ends_on),
    ltftPercent: row.ltft_percent,
    status: trainingStageStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function portfolioFolderFromRow(row: PortfolioFolderRow): PortfolioFolder {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    trainingStageId: row.training_stage_id ?? undefined,
    parentFolderId: row.parent_folder_id ?? undefined,
    folderType: portfolioFolderType(row.folder_type),
    name: row.name,
    description: row.description ?? undefined,
    startsOn: dateFromRow(row.starts_on),
    endsOn: dateFromRow(row.ends_on),
    sortOrder: row.sort_order,
    includedInReviewsByDefault: row.included_in_reviews_by_default,
    status: portfolioFolderStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function reviewPeriodFromRow(row: ReviewPeriodRow): ReviewPeriod {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    trainingStageId: row.training_stage_id ?? undefined,
    folderId: row.folder_id ?? undefined,
    name: row.name,
    reviewType: reviewPeriodType(row.review_type),
    startsOn: dateFromRow(row.starts_on),
    endsOn: dateFromRow(row.ends_on),
    lockStatus: reviewPeriodLockStatus(row.lock_status),
    lockedAt: timestampFromRow(row.locked_at),
    lockedByUserId: row.locked_by_user_id ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function careerEntryFromRow(row: CareerEntryRow): CareerEntry {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    entryType: careerEntryType(row.entry_type),
    title: row.title,
    organisationId: row.organisation_id ?? undefined,
    departmentId: row.department_id ?? undefined,
    startsOn: dateFromRow(row.starts_on),
    endsOn: dateFromRow(row.ends_on),
    ltftPercent: row.ltft_percent,
    description: row.description ?? undefined,
    verifiedByUserId: row.verified_by_user_id ?? undefined,
    verifiedAt: timestampFromRow(row.verified_at),
    status: careerEntryStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function caseLogBodyFromRow(
  body: Record<string, unknown>,
  row: ActivityRow
): Record<string, unknown> {
  return {
    ...body,
    ...definedObject({
      caseDate: caseLogDateFromRow(row.case_log_case_date),
      caseDatePrecision: caseLogDatePrecisionValue(
        row.case_log_case_date_precision
      ),
      specialty: row.case_log_specialty ?? undefined,
      setting: row.case_log_setting ?? undefined,
      patientAgeBand: row.case_log_patient_age_band ?? undefined,
      patientGenderCode: row.case_log_patient_gender_code ?? undefined,
      clinicalTheme: row.case_log_clinical_theme ?? undefined,
      diagnosisCategory: row.case_log_diagnosis_category ?? undefined,
      procedureCategory: row.case_log_procedure_category ?? undefined,
      complexityLevel: row.case_log_complexity_level ?? undefined,
      traineeRole: row.case_log_trainee_role ?? undefined,
      reflectionSummary: row.case_log_reflection_summary ?? undefined,
      deidentifiedConfirmed: row.case_log_deidentified_confirmed ?? undefined,
    }),
  };
}

function activityCommentFromRow(row: ActivityCommentRow): ActivityComment {
  return {
    id: row.id,
    activityId: row.activity_id,
    authorUserId: row.author_user_id,
    commentText: row.comment_text,
    visibility: activityCommentVisibility(row.visibility),
    parentCommentId: row.parent_comment_id ?? undefined,
    submittedAt:
      row.submitted_at instanceof Date
        ? row.submitted_at.toISOString()
        : row.submitted_at
  };
}

function activityRevisionFromRow(row: ActivityRevisionRow): ActivityRevision {
  return {
    id: row.id,
    activityId: row.activity_id,
    revisionNumber: row.revision_number,
    changedByUserId: row.changed_by_user_id,
    changeType: activityRevisionChangeType(row.change_type),
    before: row.before_jsonb ?? {},
    after: row.after_jsonb ?? {},
    changeReason: row.change_reason ?? undefined,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    metadata: row.metadata_jsonb ?? {},
  };
}

function activityCurriculumMappingFromRow(
  row: ActivityCurriculumMappingRow
): ActivityCurriculumMapping {
  return {
    id: row.id,
    activityId: row.activity_id,
    curriculumNodeId: row.curriculum_node_id,
    portfolioId: row.portfolio_id,
    curriculumVersionId: row.curriculum_version_id,
    mappingSource: activityCurriculumMappingSource(row.mapping_source),
    confidence: row.confidence ?? undefined,
    mappedByUserId: row.mapped_by_user_id ?? undefined,
    verifiedByUserId: row.verified_by_user_id ?? undefined,
    verifiedAt: row.verified_at
      ? row.verified_at instanceof Date
        ? row.verified_at.toISOString()
        : row.verified_at
      : undefined,
    status: activityCurriculumMappingStatus(row.status),
    notes: row.notes ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function activityFlagFromRow(row: ActivityFlagRow): ActivityFlag {
  return {
    id: row.id,
    activityId: row.activity_id,
    flagType: row.flag_type,
    severity: activityFlagSeverity(row.severity),
    raisedByUserId: row.raised_by_user_id ?? undefined,
    sourceType: activityFlagSourceType(row.source_type),
    status: activityFlagStatus(row.status),
    resolvedByUserId: row.resolved_by_user_id ?? undefined,
    resolvedAt:
      row.resolved_at instanceof Date
        ? row.resolved_at.toISOString()
        : row.resolved_at ?? undefined,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at
  };
}

function activityLinkFromRow(row: ActivityLinkRow): ActivityLink {
  return {
    id: row.id,
    sourceActivityId: row.source_activity_id,
    targetActivityId: row.target_activity_id,
    linkType: activityLinkType(row.link_type),
    createdByUserId: row.created_by_user_id ?? undefined,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at
  };
}

function activityTagFromRow(row: ActivityTagRow): ActivityTag {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    tagType: activityTagType(row.tag_type),
    colourKey: row.colour_key ?? undefined,
    createdByUserId: row.created_by_user_id ?? undefined,
    status: activityTagStatus(row.status)
  };
}

function activityTagAssignmentFromRow(
  row: ActivityTagAssignmentRow
): ActivityTagAssignment {
  return {
    id: row.id,
    activityId: row.activity_id,
    tagId: row.tag_id,
    taggedByUserId: row.tagged_by_user_id ?? undefined,
    sourceType: activityTagAssignmentSourceType(row.source_type),
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at
  };
}

function caseLogSafetyCheckFromRow(row: CaseLogSafetyCheckRow): CaseLogSafetyCheck {
  return {
    id: row.id,
    caseLogActivityId: row.case_log_activity_id,
    checkType: caseLogSafetyCheckType(row.check_type),
    result: caseLogSafetyCheckResult(row.result),
    findings: row.findings_jsonb ?? {},
    checkedByUserId: row.checked_by_user_id ?? undefined,
    checkedAt:
      row.checked_at instanceof Date ? row.checked_at.toISOString() : row.checked_at
  };
}

function activityAttachmentFromRow(row: ActivityAttachmentRow): ActivityAttachment {
  return {
    id: row.id,
    activityId: row.activity_id,
    fileId: row.file_id,
    attachmentType: activityAttachmentType(row.attachment_type),
    caption: row.caption ?? undefined,
    redactionStatus: activityRedactionStatus(row.redaction_status),
    virusScanStatus: activityVirusScanStatus(row.virus_scan_status),
    uploadedByUserId: row.uploaded_by_user_id,
    file: {
      id: row.file_id,
      tenantId: row.file_tenant_id,
      storageProvider: fileStorageProvider(row.file_storage_provider),
      storageBucket: row.file_storage_bucket ?? undefined,
      storageKey: row.file_storage_key,
      originalFilename: row.file_original_filename,
      mimeType: row.file_mime_type,
      sizeBytes: row.file_size_bytes,
      sha256Hash: row.file_sha256_hash
    },
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at
  };
}

function fileContentDescriptorFromRow(row: FileContentRow): RuntimeFileContent {
  return {
    fileId: row.id,
    storageProvider: fileStorageProvider(row.storage_provider) ?? "runtime",
    storageBucket: row.storage_bucket ?? undefined,
    storageKey: row.storage_key,
    originalFilename: row.original_filename,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    sha256Hash: row.sha256_hash,
    contentBase64: "",
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

function pdpItemFromRow(row: PdpItemRow): PdpItem {
  const metadata = row.metadata_jsonb ?? {};
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    placementId: row.placement_id ?? undefined,
    reviewPeriodId: row.review_period_id ?? undefined,
    title: row.title,
    learningNeed: row.learning_need ?? undefined,
    objective: row.objective,
    actionPlan: row.action_plan ?? undefined,
    successCriteria: row.success_criteria ?? undefined,
    targetDate: dateFromRow(row.target_date),
    priority: pdpPriority(row.priority),
    status: pdpStatus(row.status),
    createdByUserId: row.created_by_user_id ?? undefined,
    reviewedByUserId: row.reviewed_by_user_id ?? undefined,
    achievedAt: timestampFromRow(row.achieved_at),
    curriculumNodeIds: stringArray(metadata.curriculumNodeIds),
    evidenceActivityIds: stringArray(metadata.evidenceActivityIds),
    sourceType: stringValue(metadata.sourceType),
    sourceId: stringValue(metadata.sourceId),
  };
}

function pdpStatus(value: string): PdpItem["status"] {
  return ["planned", "in_progress", "achieved", "deferred", "cancelled"].includes(value)
    ? (value as PdpItem["status"])
    : "planned";
}

function pdpPriority(value: string): PdpItem["priority"] {
  return ["low", "normal", "high"].includes(value)
    ? (value as PdpItem["priority"])
    : "normal";
}

function pdpCurriculumMappingFromRow(
  row: PdpCurriculumMappingRow
): PdpCurriculumMapping {
  return {
    id: row.id,
    pdpItemId: row.pdp_item_id,
    curriculumNodeId: row.curriculum_node_id,
    mappedByUserId: row.mapped_by_user_id ?? undefined,
    status: pdpCurriculumMappingStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function pdpCurriculumMappingStatus(
  status: string
): PdpCurriculumMapping["status"] {
  return ["suggested", "accepted", "rejected", "verified", "retired"].includes(
    status
  )
    ? (status as PdpCurriculumMapping["status"])
    : "accepted";
}

function pdpEvidenceLinkFromRow(row: PdpEvidenceLinkRow): PdpEvidenceLink {
  return {
    id: row.id,
    pdpItemId: row.pdp_item_id,
    activityId: row.activity_id,
    linkReason: row.link_reason ?? undefined,
    linkedByUserId: row.linked_by_user_id ?? undefined,
  };
}

function coverageSnapshotFromRow(row: CoverageSnapshotRow): CoverageSnapshotRecord {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    curriculumVersionId: row.curriculum_version_id,
    reviewPeriodId: row.review_period_id ?? undefined,
    generatedAt: timestampFromRow(row.generated_at) ?? new Date().toISOString(),
    coverage: row.coverage_jsonb,
    generatedBy: coverageSnapshotGeneratedBy(row.generated_by),
    metadata: row.metadata_jsonb ?? {},
  };
}

function coverageSnapshotGeneratedBy(
  generatedBy: string
): CoverageSnapshotRecord["generatedBy"] {
  return ["rule_engine", "admin", "ai"].includes(generatedBy)
    ? (generatedBy as CoverageSnapshotRecord["generatedBy"])
    : "rule_engine";
}

function pdpReviewFromRow(row: PdpReviewRow): PdpReview {
  return {
    id: row.id,
    pdpItemId: row.pdp_item_id,
    reviewerUserId: row.reviewer_user_id,
    reviewDate: row.review_date,
    comment: row.comment ?? "",
    outcome: pdpReviewOutcome(row.outcome),
    createdAt: timestampFromRow(row.created_at) ?? new Date().toISOString(),
  };
}

function pdpActionFromRow(row: PdpActionRow): PdpAction {
  const metadata = row.metadata_jsonb ?? {};
  return {
    id: row.id,
    pdpItemId: row.pdp_item_id,
    title: row.title,
    description: row.description ?? undefined,
    dueDate: dateFromRow(row.due_date),
    assignedToUserId: row.assigned_to_user_id ?? undefined,
    status: pdpActionStatus(row.status),
    sourceType: stringValue(metadata.sourceType),
    sourceId: stringValue(metadata.sourceId),
  };
}

function pdpActionStatus(value: string): PdpAction["status"] {
  return ["open", "done", "cancelled"].includes(value)
    ? (value as PdpAction["status"])
    : "open";
}

function pdpReviewOutcome(value: string): PdpReview["outcome"] {
  return ["continue", "achieved", "revise", "defer"].includes(value)
    ? (value as PdpReview["outcome"])
    : "continue";
}

function portfolioStatus(status: string): Portfolio["status"] {
  if (["active", "paused", "completed", "read_only", "archived", "transferred"].includes(status)) {
    return status as Portfolio["status"];
  }

  return "active";
}

function portfolioVisibility(visibility: string): Portfolio["visibility"] {
  if (["private", "supervised", "review_window", "organisation_visible"].includes(visibility)) {
    return visibility as Portfolio["visibility"];
  }

  return "private";
}

function recordStatus(status: string): PortfolioType["status"] {
  return ["active", "inactive", "archived"].includes(status)
    ? (status as PortfolioType["status"])
    : "active";
}

function portfolioTypeVersionPublicationStatus(
  status: string
): PortfolioTypeVersion["publicationStatus"] {
  return publicationStatus(status);
}

function publicationStatus<
  Status extends PortfolioTypeVersion["publicationStatus"] | ActivityTemplateVersion["publicationStatus"],
>(status: string): Status {
  return ["draft", "published", "retired"].includes(status)
    ? (status as Status)
    : ("draft" as Status);
}

function trainingStageStatus(status: string): TrainingStage["status"] {
  return ["active", "inactive", "archived"].includes(status)
    ? (status as TrainingStage["status"])
    : "active";
}

function portfolioFolderType(folderType: string): PortfolioFolder["folderType"] {
  return [
    "training_level",
    "review_period",
    "placement",
    "appraisal_year",
    "custom"
  ].includes(folderType)
    ? (folderType as PortfolioFolder["folderType"])
    : "custom";
}

function portfolioFolderStatus(status: string): PortfolioFolder["status"] {
  return ["active", "inactive", "archived"].includes(status)
    ? (status as PortfolioFolder["status"])
    : "active";
}

function reviewPeriodType(reviewType: string): ReviewPeriod["reviewType"] {
  return ["interim", "annual", "placement", "final", "custom"].includes(reviewType)
    ? (reviewType as ReviewPeriod["reviewType"])
    : "custom";
}

function reviewPeriodLockStatus(
  lockStatus: string
): ReviewPeriod["lockStatus"] {
  return [
    "open",
    "locked_by_supervisor",
    "locked_by_arcp",
    "archived"
  ].includes(lockStatus)
    ? (lockStatus as ReviewPeriod["lockStatus"])
    : "open";
}

function careerEntryType(entryType: string): CareerEntry["entryType"] {
  return [
    "training_post",
    "non_training_post",
    "absence",
    "out_of_programme",
    "research",
    "maternity",
    "sickness"
  ].includes(entryType)
    ? (entryType as CareerEntry["entryType"])
    : "training_post";
}

function careerEntryStatus(status: string): CareerEntry["status"] {
  return ["active", "inactive", "archived"].includes(status)
    ? (status as CareerEntry["status"])
    : "active";
}

function activityVisibility(visibility: string): Activity["visibility"] {
  if (["private", "supervisor_visible", "reviewer_visible", "organisation_visible"].includes(visibility)) {
    return visibility as Activity["visibility"];
  }

  return "private";
}

function activityCommentVisibility(
  visibility: string
): ActivityComment["visibility"] {
  if (
    [
      "private",
      "supervisor_visible",
      "reviewer_visible",
      "organisation_visible"
    ].includes(visibility)
  ) {
    return visibility as ActivityComment["visibility"];
  }

  return "supervisor_visible";
}

function activityRevisionChangeType(changeType: string): ActivityRevision["changeType"] {
  return ["create", "edit", "submit", "lock", "redact", "admin_correction"].includes(
    changeType
  )
    ? (changeType as ActivityRevision["changeType"])
    : "edit";
}

function activityCurriculumMappingSource(
  source: string
): ActivityCurriculumMapping["mappingSource"] {
  return [
    "trainee",
    "supervisor",
    "assessor",
    "rule",
    "ai_suggestion",
    "migration",
  ].includes(source)
    ? (source as ActivityCurriculumMapping["mappingSource"])
    : "trainee";
}

function activityCurriculumMappingStatus(
  status: string
): ActivityCurriculumMapping["status"] {
  return ["suggested", "accepted", "rejected", "verified", "retired"].includes(
    status
  )
    ? (status as ActivityCurriculumMapping["status"])
    : "accepted";
}

function activityFlagSeverity(severity: string): ActivityFlag["severity"] {
  return ["info", "warning", "critical"].includes(severity)
    ? (severity as ActivityFlag["severity"])
    : "warning";
}

function activityFlagSourceType(sourceType: string): ActivityFlag["sourceType"] {
  return ["user", "ai", "rule", "auditor"].includes(sourceType)
    ? (sourceType as ActivityFlag["sourceType"])
    : "user";
}

function activityFlagStatus(status: string): ActivityFlag["status"] {
  return ["active", "resolved", "dismissed"].includes(status)
    ? (status as ActivityFlag["status"])
    : "active";
}

function activityLinkType(linkType: string): ActivityLink["linkType"] {
  return [
    "follow_up",
    "supports",
    "references",
    "correction",
    "replaces",
    "generated_from"
  ].includes(linkType)
    ? (linkType as ActivityLink["linkType"])
    : "references";
}

function activityTagType(tagType: string): ActivityTag["tagType"] {
  return [
    "personal",
    "programme_required",
    "deanery_required",
    "system",
    "ai_suggested"
  ].includes(tagType)
    ? (tagType as ActivityTag["tagType"])
    : "personal";
}

function activityTagStatus(status: string): ActivityTag["status"] {
  return ["active", "inactive", "archived"].includes(status)
    ? (status as ActivityTag["status"])
    : "active";
}

function activityTagAssignmentSourceType(
  sourceType: string
): ActivityTagAssignment["sourceType"] {
  return ["user", "rule", "ai", "import"].includes(sourceType)
    ? (sourceType as ActivityTagAssignment["sourceType"])
    : "user";
}

function caseLogSafetyCheckType(
  checkType: string
): CaseLogSafetyCheck["checkType"] {
  return ["ai_phi_scan", "human_review", "supervisor_attestation"].includes(
    checkType
  )
    ? (checkType as CaseLogSafetyCheck["checkType"])
    : "ai_phi_scan";
}

function caseLogSafetyCheckResult(
  result: string
): CaseLogSafetyCheck["result"] {
  return ["passed", "warning", "failed", "approved"].includes(result)
    ? (result as CaseLogSafetyCheck["result"])
    : "warning";
}

function activityAttachmentType(
  attachmentType: string
): ActivityAttachment["attachmentType"] {
  return [
    "upload",
    "generated_pdf",
    "imported_document",
    "image",
    "certificate"
  ].includes(attachmentType)
    ? (attachmentType as ActivityAttachment["attachmentType"])
    : "upload";
}

function fileStorageProvider(
  provider: string
): ActivityAttachment["file"]["storageProvider"] {
  return ["runtime", "s3", "gcs", "azure_blob"].includes(provider)
    ? (provider as ActivityAttachment["file"]["storageProvider"])
    : "runtime";
}

function activityVirusScanStatus(
  status: string
): ActivityAttachment["virusScanStatus"] {
  return ["pending", "clean", "infected", "failed"].includes(status)
    ? (status as ActivityAttachment["virusScanStatus"])
    : "pending";
}

function activitySubmissionStatus(status: string): Activity["submissionStatus"] {
  if (["draft", "submitted", "verified", "locked", "archived"].includes(status)) {
    return status as Activity["submissionStatus"];
  }

  return "draft";
}

function activityRedactionStatus(status: string): ActivityRedactionStatus {
  if (["not_checked", "pending", "passed", "warning", "blocked", "human_approved"].includes(status)) {
    return status as ActivityRedactionStatus;
  }

  return "not_checked";
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function caseLogDateValue(value: unknown): string | null {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value
    : null;
}

function caseLogDateFromRow(value: string | Date | null | undefined): string | undefined {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return typeof value === "string" && value.length > 0 ? value.slice(0, 10) : undefined;
}

function dateFromRow(value: string | Date | null | undefined): string | undefined {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return typeof value === "string" && value.length > 0 ? value.slice(0, 10) : undefined;
}

function timestampFromRow(
  value: string | Date | null | undefined
): string | undefined {
  if (value instanceof Date) return value.toISOString();
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function caseLogDatePrecisionValue(value: unknown): string {
  return typeof value === "string" &&
    ["day", "month", "quarter", "year", "unknown"].includes(value)
    ? value
    : "unknown";
}

function definedObject<T extends Record<string, unknown>>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, item]) => item !== undefined)
  ) as Partial<T>;
}
