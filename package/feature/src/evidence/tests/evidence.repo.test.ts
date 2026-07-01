import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  Activity,
  ActivityCurriculumMapping,
  ActivityRevision,
  ActivityTemplate,
  ActivityTemplateVersion,
  ActivityTemplateVisibilityRule,
  CareerEntry,
  CoverageSnapshotRecord,
  Portfolio,
  PortfolioFolder,
  PortfolioSettings,
  PortfolioType,
  PortfolioTypeVersion,
  PdpAction,
  PdpCurriculumMapping,
  PdpEvidenceLink,
  PdpItem,
  PdpReview,
  ReviewPeriod,
  TrainingStage,
} from "../types/index.js";
import { createRuntimeFileContent } from "../../shared/storage/index.js";

const { queries, fakePool } = vi.hoisted(() => {
  const queryLog: { text: string; params?: unknown[] }[] = [];
  return {
    queries: queryLog,
    fakePool: {
      async query(text: string, params?: unknown[]) {
        queryLog.push({ text, params });
        if (text.includes("insert into activities")) {
          return {
            rows: [
              {
                id: params?.[0],
                tenant_id: params?.[1],
                portfolio_id: params?.[2],
                activity_template_version_id: params?.[3],
                folder_id: params?.[4],
                training_stage_id: params?.[5],
                review_period_id: params?.[6],
                placement_id: params?.[7],
                creator_user_id: params?.[8],
                owner_user_id: params?.[9],
                activity_type: params?.[10],
                title: params?.[11],
                occurred_on: params?.[12],
                summary: params?.[13],
                body_jsonb: params?.[14],
                visibility: params?.[15],
                submission_status: params?.[16],
                redaction_status: params?.[17],
                source_type: params?.[18],
                source_system: params?.[19],
                source_reference: params?.[20],
                metadata_jsonb: params?.[21],
              },
            ],
          };
        }
        if (text.includes("from activities a")) {
          return {
            rows: [
              {
                id: "activity_1",
                tenant_id: "tenant_1",
                portfolio_id: "portfolio_1",
                activity_template_version_id: "activity_template_version_1",
                folder_id: "folder_1",
                training_stage_id: "stage_1",
                review_period_id: "review_period_1",
                placement_id: "placement_1",
                creator_user_id: "trainee_1",
                owner_user_id: "trainee_1",
                activity_type: "case_log",
                title: "Structured case",
                occurred_on: "2026-06-18",
                summary: "summary",
                body_jsonb: { specialty: "stale", note: "summary" },
                visibility: "supervisor_visible",
                submission_status: "submitted",
                redaction_status: "passed",
                source_type: "manual",
                source_system: "eportfolio",
                source_reference: "case-log-1",
                metadata_jsonb: {
                  tagIds: ["tag_1"],
                  fileIds: [],
                  curriculumNodeIds: ["hlo1"],
                },
                case_log_case_date: "2026-06-18",
                case_log_case_date_precision: "day",
                case_log_specialty: "General adult psychiatry",
                case_log_setting: "outpatient",
                case_log_patient_age_band: "18-25",
                case_log_patient_gender_code: "not_recorded",
                case_log_clinical_theme: "risk",
                case_log_diagnosis_category: "mood disorder",
                case_log_procedure_category: "assessment",
                case_log_complexity_level: "moderate",
                case_log_trainee_role: "supervised_primary",
                case_log_reflection_summary: "Learning summary",
                case_log_deidentified_confirmed: true,
              },
            ],
          };
        }
        if (text.includes("insert into portfolio_settings")) {
          return {
            rows: [
              {
                id: params?.[0],
                portfolio_id: params?.[1],
                allow_supervisor_comments: params?.[2],
                allow_trainee_private_reflections: params?.[3],
                allow_external_assessors: params?.[4],
                require_ai_redaction_before_submit: params?.[5],
                require_supervisor_attestation_for_case_import: params?.[6],
                settings_jsonb: params?.[7],
                metadata_jsonb: params?.[8],
              },
            ],
          };
        }
        if (text.includes("from portfolio_settings")) {
          return {
            rows: [
              {
                id: "settings_1",
                portfolio_id: "portfolio_1",
                allow_supervisor_comments: true,
                allow_trainee_private_reflections: true,
                allow_external_assessors: false,
                require_ai_redaction_before_submit: true,
                require_supervisor_attestation_for_case_import: true,
                settings_jsonb: { submissionGovernanceProfile: "strict" },
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into portfolio_types")) {
          return {
            rows: [
              {
                id: params?.[0],
                tenant_id: params?.[1],
                name: params?.[2],
                description: params?.[3],
                owner_role_key: params?.[4],
                default_curriculum_framework_id: params?.[5],
                default_form_pack_id: params?.[6],
                owner_organisation_id: params?.[7],
                status: params?.[8],
                metadata_jsonb: params?.[9],
              },
            ],
          };
        }
        if (text.includes("from portfolio_types")) {
          return {
            rows: [
              {
                id: "portfolio_type_1",
                tenant_id: "tenant_1",
                name: "Psychiatry Trainee",
                description: "Default portfolio type.",
                owner_role_key: "trainee",
                default_curriculum_framework_id: null,
                default_form_pack_id: null,
                owner_organisation_id: "organisation_1",
                status: "active",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into portfolio_type_versions")) {
          return {
            rows: [
              {
                id: params?.[0],
                portfolio_type_id: params?.[1],
                version_label: params?.[2],
                effective_from: params?.[3],
                effective_to: params?.[4],
                default_layout_jsonb: params?.[5],
                default_folder_rules_jsonb: params?.[6],
                default_activity_templates_jsonb: params?.[7],
                default_permissions_jsonb: params?.[8],
                schema_jsonb: params?.[9],
                publication_status: params?.[10],
                published_at: params?.[11],
                published_by_user_id: params?.[12],
                metadata_jsonb: params?.[13],
              },
            ],
          };
        }
        if (text.includes("from portfolio_type_versions")) {
          return {
            rows: [
              {
                id: "portfolio_type_version_1",
                portfolio_type_id: "portfolio_type_1",
                version_label: "2027 review layout",
                effective_from: "2027-08-01T00:00:00.000Z",
                effective_to: null,
                default_layout_jsonb: { sections: ["career_history"] },
                default_folder_rules_jsonb: {
                  requireReviewPeriodForPlacementFolders: true,
                },
                default_activity_templates_jsonb: { enabledTypes: ["reflection"] },
                default_permissions_jsonb: { supervisorCanComment: true },
                schema_jsonb: { trainingLevels: ["CT1"] },
                publication_status: "published",
                published_at: "2026-06-30T10:00:00.000Z",
                published_by_user_id: "admin_1",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into activity_templates")) {
          return {
            rows: [
              {
                id: params?.[0],
                tenant_id: params?.[1],
                portfolio_type_id: params?.[2],
                name: params?.[3],
                activity_type: params?.[4],
                description: params?.[5],
                icon_key: params?.[6],
                owner_organisation_id: params?.[7],
                status: params?.[8],
                metadata_jsonb: params?.[9],
              },
            ],
          };
        }
        if (text.includes("from activity_templates")) {
          return {
            rows: [
              {
                id: "activity_template_1",
                tenant_id: "tenant_1",
                portfolio_type_id: "portfolio_type_1",
                name: "Structured Reflection",
                activity_type: "reflection",
                description: "Reflective practice template.",
                icon_key: "notebook-pen",
                owner_organisation_id: "organisation_1",
                status: "active",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into activity_template_versions")) {
          return {
            rows: [
              {
                id: params?.[0],
                activity_template_id: params?.[1],
                version_label: params?.[2],
                effective_from: params?.[3],
                effective_to: params?.[4],
                schema_jsonb: params?.[5],
                publication_status: params?.[6],
                published_at: params?.[7],
                published_by_user_id: params?.[8],
                metadata_jsonb: params?.[9],
              },
            ],
          };
        }
        if (text.includes("from activity_template_versions")) {
          return {
            rows: [
              {
                id: "activity_template_version_1",
                activity_template_id: "activity_template_1",
                version_label: "2027 structured reflection",
                effective_from: "2027-08-01T00:00:00.000Z",
                effective_to: null,
                schema_jsonb: { fields: ["reflectionFocus", "summary"] },
                publication_status: "published",
                published_at: "2026-06-30T10:30:00.000Z",
                published_by_user_id: "admin_1",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into activity_template_visibility_rules")) {
          return {
            rows: [
              {
                id: params?.[0],
                activity_template_version_id: params?.[1],
                role_key: params?.[2],
                can_create: params?.[3],
                can_view: params?.[4],
                can_edit_before_submit: params?.[5],
                can_comment: params?.[6],
                can_map_to_curriculum: params?.[7],
                constraints_jsonb: params?.[8],
                status: params?.[9],
                metadata_jsonb: params?.[10],
              },
            ],
          };
        }
        if (text.includes("from activity_template_visibility_rules")) {
          return {
            rows: [
              {
                id: "activity_template_visibility_rule_1",
                activity_template_version_id: "activity_template_version_1",
                role_key: "trainee",
                can_create: true,
                can_view: true,
                can_edit_before_submit: true,
                can_comment: false,
                can_map_to_curriculum: true,
                constraints_jsonb: { draftPrivateByDefault: true },
                status: "active",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into career_entries")) {
          return {
            rows: [
              {
                id: params?.[0],
                portfolio_id: params?.[1],
                entry_type: params?.[2],
                title: params?.[3],
                organisation_id: params?.[4],
                department_id: params?.[5],
                starts_on: params?.[6],
                ends_on: params?.[7],
                ltft_percent: params?.[8],
                description: params?.[9],
                verified_by_user_id: params?.[10],
                verified_at: params?.[11],
                status: params?.[12],
                metadata_jsonb: params?.[13],
              },
            ],
          };
        }
        if (text.includes("insert into training_stages")) {
          return {
            rows: [
              {
                id: params?.[0],
                portfolio_id: params?.[1],
                curriculum_version_id: params?.[2],
                code: params?.[3],
                title: params?.[4],
                starts_on: params?.[5],
                ends_on: params?.[6],
                ltft_percent: params?.[7],
                status: params?.[8],
                metadata_jsonb: params?.[9],
              },
            ],
          };
        }
        if (text.includes("from training_stages")) {
          return {
            rows: [
              {
                id: "stage_1",
                portfolio_id: "portfolio_1",
                curriculum_version_id: null,
                code: "CT1",
                title: "Core Training Year 1",
                starts_on: "2026-08-05",
                ends_on: "2027-08-03",
                ltft_percent: 100,
                status: "active",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into portfolio_folders")) {
          return {
            rows: [
              {
                id: params?.[0],
                portfolio_id: params?.[1],
                training_stage_id: params?.[2],
                parent_folder_id: params?.[3],
                folder_type: params?.[4],
                name: params?.[5],
                description: params?.[6],
                starts_on: params?.[7],
                ends_on: params?.[8],
                sort_order: params?.[9],
                included_in_reviews_by_default: params?.[10],
                status: params?.[11],
                metadata_jsonb: params?.[12],
              },
            ],
          };
        }
        if (text.includes("from portfolio_folders")) {
          return {
            rows: [
              {
                id: "folder_1",
                portfolio_id: "portfolio_1",
                training_stage_id: "stage_1",
                parent_folder_id: null,
                folder_type: "placement",
                name: "Liaison psychiatry placement folder",
                description: "Placement folder.",
                starts_on: "2027-02-04",
                ends_on: "2027-08-03",
                sort_order: 20,
                included_in_reviews_by_default: true,
                status: "active",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into review_periods")) {
          return {
            rows: [
              {
                id: params?.[0],
                portfolio_id: params?.[1],
                training_stage_id: params?.[2],
                folder_id: params?.[3],
                name: params?.[4],
                review_type: params?.[5],
                starts_on: params?.[6],
                ends_on: params?.[7],
                lock_status: params?.[8],
                locked_at: params?.[9],
                locked_by_user_id: params?.[10],
                metadata_jsonb: params?.[11],
              },
            ],
          };
        }
        if (text.includes("from review_periods")) {
          return {
            rows: [
              {
                id: "period_1",
                portfolio_id: "portfolio_1",
                training_stage_id: "stage_1",
                folder_id: "folder_1",
                name: "Liaison placement review",
                review_type: "placement",
                starts_on: "2027-02-04",
                ends_on: "2027-08-03",
                lock_status: "open",
                locked_at: null,
                locked_by_user_id: null,
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("from career_entries")) {
          return {
            rows: [
              {
                id: "career_1",
                portfolio_id: "portfolio_1",
                entry_type: "training_post",
                title: "CT1 liaison psychiatry training post",
                organisation_id: "organisation_1",
                department_id: "department_1",
                starts_on: "2027-02-04",
                ends_on: "2027-08-03",
                ltft_percent: 80,
                description: "Verified training post.",
                verified_by_user_id: "admin_1",
                verified_at: "2026-06-30T09:00:00.000Z",
                status: "active",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into activity_revisions")) {
          return {
            rows: [
              {
                id: params?.[0],
                activity_id: params?.[1],
                revision_number: params?.[2],
                changed_by_user_id: params?.[3],
                change_type: params?.[4],
                before_jsonb: params?.[5],
                after_jsonb: params?.[6],
                change_reason: params?.[7],
                created_at: params?.[8],
                metadata_jsonb: params?.[9],
              },
            ],
          };
        }
        if (text.includes("from activity_revisions")) {
          return {
            rows: [
              {
                id: "revision_1",
                activity_id: "activity_1",
                revision_number: 1,
                changed_by_user_id: "admin_1",
                change_type: "admin_correction",
                before_jsonb: { summary: "Before" },
                after_jsonb: { summary: "After" },
                change_reason: "Corrected summary.",
                created_at: "2026-06-30T12:00:00.000Z",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into activity_curriculum_mappings")) {
          return {
            rows: [
              {
                id: params?.[0],
                activity_id: params?.[1],
                curriculum_node_id: params?.[2],
                portfolio_id: params?.[3],
                curriculum_version_id: params?.[4],
                mapping_source: params?.[5],
                confidence: params?.[6],
                mapped_by_user_id: params?.[7],
                verified_by_user_id: params?.[8],
                verified_at: params?.[9],
                status: params?.[10],
                notes: params?.[11],
                metadata_jsonb: params?.[12],
              },
            ],
          };
        }
        if (text.includes("from activity_curriculum_mappings")) {
          return {
            rows: [
              {
                id: "mapping_1",
                activity_id: "activity_1",
                curriculum_node_id: "hlo2",
                portfolio_id: "portfolio_1",
                curriculum_version_id: "curriculum_2026",
                mapping_source: "supervisor",
                confidence: 95,
                mapped_by_user_id: "trainee_1",
                verified_by_user_id: "supervisor_1",
                verified_at: "2026-06-30T12:30:00.000Z",
                status: "verified",
                notes: "Strong evidence.",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into pdp_items")) {
          return {
            rows: [
              {
                id: params?.[0],
                portfolio_id: params?.[1],
                placement_id: params?.[2],
                review_period_id: params?.[3],
                title: params?.[4],
                learning_need: params?.[5],
                objective: params?.[6],
                action_plan: params?.[7],
                success_criteria: params?.[8],
                target_date: params?.[9],
                priority: params?.[10],
                status: params?.[11],
                created_by_user_id: params?.[12],
                reviewed_by_user_id: params?.[13],
                achieved_at: params?.[14],
                metadata_jsonb: params?.[15],
              },
            ],
          };
        }
        if (text.includes("from pdp_items")) {
          return {
            rows: [
              {
                id: "pdp_1",
                portfolio_id: "portfolio_1",
                placement_id: "placement_1",
                review_period_id: "review_period_1",
                title: "Improve assessment structure",
                learning_need: "Improve risk formulation structure",
                objective: "Use a consistent assessment format",
                action_plan: "Discuss a case in supervision",
                success_criteria: "Supervisor confirms the structure is complete",
                target_date: "2027-03-31",
                priority: "high",
                status: "achieved",
                created_by_user_id: "trainee_1",
                reviewed_by_user_id: "supervisor_1",
                achieved_at: "2027-03-01T09:30:00.000Z",
                metadata_jsonb: {
                  curriculumNodeIds: ["hlo2"],
                  evidenceActivityIds: ["activity_1"],
                  sourceType: "supervision",
                  sourceId: "review_1",
                },
              },
            ],
          };
        }
        if (text.includes("insert into pdp_evidence_links")) {
          return {
            rows: [
              {
                id: params?.[0],
                pdp_item_id: params?.[1],
                activity_id: params?.[2],
                link_reason: params?.[3],
                linked_by_user_id: params?.[4],
              },
            ],
          };
        }
        if (text.includes("from pdp_evidence_links")) {
          return {
            rows: [
              {
                id: "pdp_link_1",
                pdp_item_id: "pdp_1",
                activity_id: "activity_1",
                link_reason: "Submitted evidence for current PDP objective",
                linked_by_user_id: "trainee_1",
              },
            ],
          };
        }
        if (text.includes("insert into pdp_actions")) {
          return {
            rows: [
              {
                id: params?.[0],
                pdp_item_id: params?.[1],
                title: params?.[2],
                description: params?.[3],
                due_date: params?.[4],
                assigned_to_user_id: params?.[5],
                status: params?.[6],
                metadata_jsonb: params?.[7],
              },
            ],
          };
        }
        if (text.includes("from pdp_actions")) {
          return {
            rows: [
              {
                id: "pdp_action_1",
                pdp_item_id: "pdp_1",
                title: "Book supervision follow-up",
                description: "Agree next PDP evidence with supervisor",
                due_date: "2027-04-15",
                assigned_to_user_id: "trainee_1",
                status: "open",
                metadata_jsonb: {
                  sourceType: "supervision",
                  sourceId: "review_1",
                },
              },
            ],
          };
        }
        if (text.includes("insert into pdp_reviews")) {
          return {
            rows: [
              {
                id: params?.[0],
                pdp_item_id: params?.[1],
                reviewer_user_id: params?.[2],
                review_date: params?.[3],
                comment: params?.[4],
                outcome: params?.[5],
                created_at: params?.[6],
              },
            ],
          };
        }
        if (text.includes("from pdp_reviews")) {
          return {
            rows: [
              {
                id: "pdp_review_1",
                pdp_item_id: "pdp_1",
                reviewer_user_id: "supervisor_1",
                review_date: "2027-03-01",
                comment: "Supervisor reviewed current PDP progress",
                outcome: "continue",
                created_at: "2027-03-01T09:30:00.000Z",
              },
            ],
          };
        }
        if (text.includes("insert into pdp_curriculum_mappings")) {
          return {
            rows: [
              {
                id: params?.[0],
                pdp_item_id: params?.[1],
                curriculum_node_id: params?.[2],
                mapped_by_user_id: params?.[3],
                status: params?.[4],
                metadata_jsonb: params?.[5],
              },
            ],
          };
        }
        if (text.includes("from pdp_curriculum_mappings")) {
          return {
            rows: [
              {
                id: "pdp_mapping_1",
                pdp_item_id: "pdp_1",
                curriculum_node_id: "hlo2",
                mapped_by_user_id: "trainee_1",
                status: "verified",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into coverage_snapshots")) {
          return {
            rows: [
              {
                id: params?.[0],
                portfolio_id: params?.[1],
                curriculum_version_id: params?.[2],
                review_period_id: params?.[3],
                generated_at: params?.[4],
                coverage_jsonb: params?.[5],
                generated_by: params?.[6],
                metadata_jsonb: params?.[7],
              },
            ],
          };
        }
        if (text.includes("from coverage_snapshots")) {
          return {
            rows: [
              {
                id: "coverage_snapshot_1",
                portfolio_id: "portfolio_1",
                curriculum_version_id: "curriculum_2026",
                review_period_id: "review_period_1",
                generated_at: "2026-06-30T20:00:00.000Z",
                coverage_jsonb: {
                  portfolioId: "portfolio_1",
                  curriculumVersionId: "curriculum_2026",
                  mappedSubmittedActivities: 1,
                  curriculumNodeCounts: { hlo2: 1 },
                },
                generated_by: "rule_engine",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("from files")) {
          return {
            rows: [
              {
                id: "file_1",
                tenant_id: "tenant_1",
                storage_provider: "s3",
                storage_bucket: "portfolio-evidence",
                storage_key: "s3/portfolio-evidence/activity_1/file_1",
                original_filename: "note.txt",
                mime_type: "text/plain",
                size_bytes: Buffer.byteLength("stored content"),
                sha256_hash:
                  "4bda2c21c9083c6e20c7290dac2e07ab7310a0ac560cb9d22f1250a9800c5eb4",
                created_at: "2026-06-30T10:00:00.000Z",
              },
            ],
          };
        }
        return { rows: [] };
      },
      async end() {
        return;
      },
    },
  };
});

vi.mock("@eportfolio/db", () => ({
  createPool: () => fakePool,
}));

describe("evidence repository", () => {
  beforeEach(() => {
    queries.length = 0;
  });

  it("persists and hydrates structured case-log rows through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const activity: Activity = {
      id: "activity_1",
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      activityTemplateVersionId: "activity_template_version_1",
      folderId: "folder_1",
      trainingStageId: "stage_1",
      reviewPeriodId: "review_period_1",
      placementId: "placement_1",
      creatorUserId: "trainee_1",
      ownerUserId: "trainee_1",
      activityType: "case_log",
      title: "Structured case",
      occurredOn: "2026-06-18",
      summary: "summary",
      body: {
        caseDate: "2026-06-18",
        caseDatePrecision: "day",
        specialty: "General adult psychiatry",
        setting: "outpatient",
        patientAgeBand: "18-25",
        diagnosisCategory: "mood disorder",
        traineeRole: "supervised_primary",
        deidentifiedConfirmed: true,
      },
      visibility: "supervisor_visible",
      submissionStatus: "submitted",
      redactionStatus: "passed",
      sourceType: "manual",
      sourceSystem: "eportfolio",
      sourceReference: "case-log-1",
      tagIds: ["tag_1"],
      fileIds: [],
      curriculumNodeIds: ["hlo1"],
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: { portfolio, activities: [] },
    });

    await repository.saveActivity(activity);
    const caseLogQuery = queries.find((query) =>
      query.text.includes("insert into case_logs")
    );
    expect(caseLogQuery?.params).toEqual(
      expect.arrayContaining([
        "activity_1",
        "portfolio_1",
        "2026-06-18",
        "day",
        "General adult psychiatry",
        "outpatient",
        "18-25",
        "mood disorder",
        "supervised_primary",
        true,
        "trainee_1",
      ])
    );
    const insertActivityQuery = queries.find((query) =>
      query.text.includes("insert into activities")
    );
    expect(insertActivityQuery?.params).toEqual(
      expect.arrayContaining([
        "activity_template_version_1",
        "folder_1",
        "stage_1",
        "review_period_1",
        "placement_1",
        "2026-06-18",
        "manual",
        "eportfolio",
        "case-log-1",
      ])
    );

    const activities = await repository.listActivities("portfolio_1");

    expect(activities[0]).toMatchObject({
      activityTemplateVersionId: "activity_template_version_1",
      folderId: "folder_1",
      trainingStageId: "stage_1",
      reviewPeriodId: "review_period_1",
      placementId: "placement_1",
      activityType: "case_log",
      occurredOn: "2026-06-18",
      sourceType: "manual",
      sourceSystem: "eportfolio",
      sourceReference: "case-log-1",
      body: {
        caseDate: "2026-06-18",
        caseDatePrecision: "day",
        specialty: "General adult psychiatry",
        setting: "outpatient",
        patientAgeBand: "18-25",
        patientGenderCode: "not_recorded",
        clinicalTheme: "risk",
        diagnosisCategory: "mood disorder",
        procedureCategory: "assessment",
        complexityLevel: "moderate",
        traineeRole: "supervised_primary",
        reflectionSummary: "Learning summary",
        deidentifiedConfirmed: true,
      },
    });
  });

  it("delegates DB-backed external file content to configured object storage", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const content = createRuntimeFileContent({
      fileId: "file_1",
      activityId: "activity_1",
      originalFilename: "note.txt",
      storageProvider: "s3",
      storageBucket: "portfolio-evidence",
      storageKey: "s3/portfolio-evidence/activity_1/file_1",
      mimeType: "text/plain",
      contentText: "stored content",
    });
    const objectStorage = {
      putObject: vi.fn(async () => undefined),
      getObject: vi.fn(async () => content),
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      objectStorage,
      fallback: { portfolio, activities: [] },
    });

    await repository.saveFileContent(content);
    const read = await repository.getFileContent("file_1");

    expect(objectStorage.putObject).toHaveBeenCalledWith(content);
    expect(objectStorage.getObject).toHaveBeenCalledWith(
      expect.objectContaining({
        fileId: "file_1",
        storageProvider: "s3",
        storageBucket: "portfolio-evidence",
        storageKey: "s3/portfolio-evidence/activity_1/file_1",
        originalFilename: "note.txt",
        mimeType: "text/plain",
      })
    );
    expect(read).toEqual(content);
  });

  it("persists and hydrates activity revisions through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const revision: ActivityRevision = {
      id: "revision_1",
      activityId: "activity_1",
      revisionNumber: 1,
      changedByUserId: "admin_1",
      changeType: "admin_correction",
      before: { summary: "Before" },
      after: { summary: "After" },
      changeReason: "Corrected summary.",
      createdAt: "2026-06-30T12:00:00.000Z",
      metadata: { source: "test" },
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: { portfolio, activities: [], activityRevisions: [] },
    });

    await repository.saveActivityRevision(revision);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into activity_revisions")
    );
    expect(insertQuery?.params).toEqual([
      "revision_1",
      "activity_1",
      1,
      "admin_1",
      "admin_correction",
      { summary: "Before" },
      { summary: "After" },
      "Corrected summary.",
      "2026-06-30T12:00:00.000Z",
      { source: "test" },
    ]);

    await expect(repository.listActivityRevisions("activity_1")).resolves.toEqual([
      expect.objectContaining({
        id: "revision_1",
        activityId: "activity_1",
        revisionNumber: 1,
        changedByUserId: "admin_1",
        changeType: "admin_correction",
        before: { summary: "Before" },
        after: { summary: "After" },
        changeReason: "Corrected summary.",
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates activity curriculum mappings through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
      currentCurriculumVersionId: "curriculum_2026",
    };
    const mapping: ActivityCurriculumMapping = {
      id: "mapping_1",
      activityId: "activity_1",
      curriculumNodeId: "hlo2",
      portfolioId: "portfolio_1",
      curriculumVersionId: "curriculum_2026",
      mappingSource: "supervisor",
      confidence: 95,
      mappedByUserId: "trainee_1",
      verifiedByUserId: "supervisor_1",
      verifiedAt: "2026-06-30T12:30:00.000Z",
      status: "verified",
      notes: "Strong evidence.",
      metadata: { source: "test" },
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: { portfolio, activities: [], activityCurriculumMappings: [] },
    });

    await repository.saveActivityCurriculumMapping(mapping);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into activity_curriculum_mappings")
    );
    expect(insertQuery?.params).toEqual([
      "mapping_1",
      "activity_1",
      "hlo2",
      "portfolio_1",
      "curriculum_2026",
      "supervisor",
      95,
      "trainee_1",
      "supervisor_1",
      "2026-06-30T12:30:00.000Z",
      "verified",
      "Strong evidence.",
      { source: "test" },
    ]);

    await expect(
      repository.listActivityCurriculumMappings("activity_1")
    ).resolves.toEqual([
      expect.objectContaining({
        id: "mapping_1",
        activityId: "activity_1",
        curriculumNodeId: "hlo2",
        portfolioId: "portfolio_1",
        curriculumVersionId: "curriculum_2026",
        mappingSource: "supervisor",
        confidence: 95,
        mappedByUserId: "trainee_1",
        verifiedByUserId: "supervisor_1",
        status: "verified",
        notes: "Strong evidence.",
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates PDP curriculum mappings through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const mapping: PdpCurriculumMapping = {
      id: "pdp_mapping_1",
      pdpItemId: "pdp_1",
      curriculumNodeId: "hlo2",
      mappedByUserId: "trainee_1",
      status: "verified",
      metadata: { source: "test" },
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: {
        portfolio,
        activities: [],
        pdpCurriculumMappings: [],
      },
    });

    await repository.savePdpCurriculumMapping(mapping);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into pdp_curriculum_mappings")
    );
    expect(insertQuery?.params).toEqual([
      "pdp_mapping_1",
      "pdp_1",
      "hlo2",
      "trainee_1",
      "verified",
      { source: "test" },
    ]);

    await expect(
      repository.listPdpCurriculumMappings("pdp_1")
    ).resolves.toEqual([
      expect.objectContaining({
        id: "pdp_mapping_1",
        pdpItemId: "pdp_1",
        curriculumNodeId: "hlo2",
        mappedByUserId: "trainee_1",
        status: "verified",
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates PDP item detail fields through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const item: PdpItem = {
      id: "pdp_1",
      portfolioId: "portfolio_1",
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
      title: "Improve assessment structure",
      learningNeed: "Improve risk formulation structure",
      objective: "Use a consistent assessment format",
      actionPlan: "Discuss a case in supervision",
      successCriteria: "Supervisor confirms the structure is complete",
      targetDate: "2027-03-31",
      priority: "high",
      createdByUserId: "trainee_1",
      reviewedByUserId: "supervisor_1",
      achievedAt: "2027-03-01T09:30:00.000Z",
      status: "achieved",
      curriculumNodeIds: ["hlo2"],
      evidenceActivityIds: ["activity_1"],
      sourceType: "supervision",
      sourceId: "review_1",
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: {
        portfolio,
        activities: [],
        pdpItems: [],
      },
    });

    await repository.savePdpItem(item);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into pdp_items")
    );
    expect(insertQuery?.params).toEqual([
      "pdp_1",
      "portfolio_1",
      "placement_1",
      "review_period_1",
      "Improve assessment structure",
      "Improve risk formulation structure",
      "Use a consistent assessment format",
      "Discuss a case in supervision",
      "Supervisor confirms the structure is complete",
      "2027-03-31",
      "high",
      "achieved",
      "trainee_1",
      "supervisor_1",
      "2027-03-01T09:30:00.000Z",
      {
        curriculumNodeIds: ["hlo2"],
        evidenceActivityIds: ["activity_1"],
        sourceType: "supervision",
        sourceId: "review_1",
      },
    ]);

    await expect(repository.listPdpItems("portfolio_1")).resolves.toEqual([
      expect.objectContaining({
        id: "pdp_1",
        portfolioId: "portfolio_1",
        placementId: "placement_1",
        reviewPeriodId: "review_period_1",
        learningNeed: "Improve risk formulation structure",
        actionPlan: "Discuss a case in supervision",
        successCriteria: "Supervisor confirms the structure is complete",
        targetDate: "2027-03-31",
        priority: "high",
        createdByUserId: "trainee_1",
        reviewedByUserId: "supervisor_1",
        achievedAt: "2027-03-01T09:30:00.000Z",
        curriculumNodeIds: ["hlo2"],
        evidenceActivityIds: ["activity_1"],
        sourceType: "supervision",
        sourceId: "review_1",
      }),
    ]);
  });

  it("persists and hydrates PDP evidence links through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const link: PdpEvidenceLink = {
      id: "pdp_link_1",
      pdpItemId: "pdp_1",
      activityId: "activity_1",
      linkReason: "Submitted evidence for current PDP objective",
      linkedByUserId: "trainee_1",
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: {
        portfolio,
        activities: [],
        pdpEvidenceLinks: [],
      },
    });

    await repository.savePdpEvidenceLink(link);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into pdp_evidence_links")
    );
    expect(insertQuery?.params).toEqual([
      "pdp_link_1",
      "pdp_1",
      "activity_1",
      "Submitted evidence for current PDP objective",
      "trainee_1",
      {},
    ]);

    await expect(repository.listPdpEvidenceLinks("pdp_1")).resolves.toEqual([
      expect.objectContaining({
        id: "pdp_link_1",
        pdpItemId: "pdp_1",
        activityId: "activity_1",
        linkReason: "Submitted evidence for current PDP objective",
        linkedByUserId: "trainee_1",
      }),
    ]);
  });

  it("persists and hydrates PDP action due dates and assignees through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const action: PdpAction = {
      id: "pdp_action_1",
      pdpItemId: "pdp_1",
      title: "Book supervision follow-up",
      description: "Agree next PDP evidence with supervisor",
      dueDate: "2027-04-15",
      assignedToUserId: "trainee_1",
      status: "open",
      sourceType: "supervision",
      sourceId: "review_1",
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: {
        portfolio,
        activities: [],
        pdpActions: [],
      },
    });

    await repository.savePdpAction(action);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into pdp_actions")
    );
    expect(insertQuery?.params).toEqual([
      "pdp_action_1",
      "pdp_1",
      "Book supervision follow-up",
      "Agree next PDP evidence with supervisor",
      "2027-04-15",
      "trainee_1",
      "open",
      {
        sourceType: "supervision",
        sourceId: "review_1",
      },
    ]);

    await expect(repository.listPdpActions("pdp_1")).resolves.toEqual([
      expect.objectContaining({
        id: "pdp_action_1",
        pdpItemId: "pdp_1",
        title: "Book supervision follow-up",
        description: "Agree next PDP evidence with supervisor",
        dueDate: "2027-04-15",
        assignedToUserId: "trainee_1",
        status: "open",
        sourceType: "supervision",
        sourceId: "review_1",
      }),
    ]);
  });

  it("persists and hydrates PDP review creation timestamps through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const review: PdpReview = {
      id: "pdp_review_1",
      pdpItemId: "pdp_1",
      reviewerUserId: "supervisor_1",
      reviewDate: "2027-03-01",
      comment: "Supervisor reviewed current PDP progress",
      outcome: "continue",
      createdAt: "2027-03-01T09:30:00.000Z",
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: {
        portfolio,
        activities: [],
        pdpReviews: [],
      },
    });

    await repository.savePdpReview(review);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into pdp_reviews")
    );
    expect(insertQuery?.params).toEqual([
      "pdp_review_1",
      "pdp_1",
      "supervisor_1",
      "2027-03-01",
      "Supervisor reviewed current PDP progress",
      "continue",
      "2027-03-01T09:30:00.000Z",
    ]);

    await expect(repository.listPdpReviews("pdp_1")).resolves.toEqual([
      expect.objectContaining({
        id: "pdp_review_1",
        pdpItemId: "pdp_1",
        reviewerUserId: "supervisor_1",
        reviewDate: "2027-03-01",
        comment: "Supervisor reviewed current PDP progress",
        outcome: "continue",
        createdAt: "2027-03-01T09:30:00.000Z",
      }),
    ]);
  });

  it("persists and hydrates coverage snapshots through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const snapshot: CoverageSnapshotRecord = {
      id: "coverage_snapshot_1",
      portfolioId: "portfolio_1",
      curriculumVersionId: "curriculum_2026",
      reviewPeriodId: "review_period_1",
      generatedAt: "2026-06-30T20:00:00.000Z",
      generatedBy: "rule_engine",
      coverage: {
        portfolioId: "portfolio_1",
        curriculumVersionId: "curriculum_2026",
        mappedSubmittedActivities: 1,
        curriculumNodeCounts: { hlo2: 1 },
      },
      metadata: { source: "test" },
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: {
        portfolio,
        activities: [],
        coverageSnapshots: [],
      },
    });

    await repository.saveCoverageSnapshot(snapshot);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into coverage_snapshots")
    );
    expect(insertQuery?.params).toEqual([
      "coverage_snapshot_1",
      "portfolio_1",
      "curriculum_2026",
      "review_period_1",
      "2026-06-30T20:00:00.000Z",
      snapshot.coverage,
      "rule_engine",
      { source: "test" },
    ]);

    await expect(repository.listCoverageSnapshots("portfolio_1")).resolves.toEqual([
      expect.objectContaining({
        id: "coverage_snapshot_1",
        portfolioId: "portfolio_1",
        curriculumVersionId: "curriculum_2026",
        reviewPeriodId: "review_period_1",
        generatedAt: "2026-06-30T20:00:00.000Z",
        generatedBy: "rule_engine",
        coverage: {
          portfolioId: "portfolio_1",
          curriculumVersionId: "curriculum_2026",
          mappedSubmittedActivities: 1,
          curriculumNodeCounts: { hlo2: 1 },
        },
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates career history entries through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const entry: CareerEntry = {
      id: "career_1",
      portfolioId: "portfolio_1",
      entryType: "training_post",
      title: "CT1 liaison psychiatry training post",
      organisationId: "organisation_1",
      departmentId: "department_1",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03",
      ltftPercent: 80,
      description: "Verified training post.",
      verifiedByUserId: "admin_1",
      verifiedAt: "2026-06-30T09:00:00.000Z",
      status: "active",
      metadata: { source: "test" },
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: { portfolio, activities: [], careerEntries: [] },
    });

    await repository.saveCareerEntry(entry);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into career_entries")
    );
    expect(insertQuery?.params).toEqual(
      expect.arrayContaining([
        "career_1",
        "portfolio_1",
        "training_post",
        "CT1 liaison psychiatry training post",
        "organisation_1",
        "department_1",
        "2027-02-04",
        "2027-08-03",
        80,
        "Verified training post.",
        "admin_1",
        "2026-06-30T09:00:00.000Z",
        "active",
      ])
    );

    const entries = await repository.listCareerEntries("portfolio_1");

    expect(entries[0]).toMatchObject({
      id: "career_1",
      portfolioId: "portfolio_1",
      entryType: "training_post",
      title: "CT1 liaison psychiatry training post",
      organisationId: "organisation_1",
      departmentId: "department_1",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03",
      ltftPercent: 80,
      verifiedByUserId: "admin_1",
      status: "active",
    });
  });

  it("persists and hydrates portfolio settings through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const settings: PortfolioSettings = {
      id: "settings_1",
      portfolioId: "portfolio_1",
      allowSupervisorComments: true,
      allowTraineePrivateReflections: true,
      allowExternalAssessors: false,
      requireAiRedactionBeforeSubmit: true,
      requireSupervisorAttestationForCaseImport: true,
      settings: { submissionGovernanceProfile: "strict" },
      metadata: { source: "test" },
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: { portfolio, activities: [] },
    });

    await repository.savePortfolioSettings(settings);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into portfolio_settings")
    );
    expect(insertQuery?.params).toEqual(
      expect.arrayContaining([
        "settings_1",
        "portfolio_1",
        true,
        true,
        false,
        true,
        true,
      ])
    );

    await expect(repository.getPortfolioSettings("portfolio_1")).resolves.toEqual(
      expect.objectContaining({
        id: "settings_1",
        portfolioId: "portfolio_1",
        allowExternalAssessors: false,
        requireAiRedactionBeforeSubmit: true,
        requireSupervisorAttestationForCaseImport: true,
        settings: { submissionGovernanceProfile: "strict" },
      })
    );
  });

  it("persists and hydrates portfolio types through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      portfolioTypeId: "portfolio_type_1",
      portfolioTypeVersionId: "portfolio_type_version_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      trainingStartDate: "2026-08-05",
      expectedCompletionDate: "2029-08-03",
      status: "active",
      visibility: "supervised",
      currentTrainingLevel: "CT1",
    };
    const portfolioType: PortfolioType = {
      id: "portfolio_type_1",
      tenantId: "tenant_1",
      name: "Psychiatry Trainee",
      description: "Default portfolio type.",
      ownerRoleKey: "trainee",
      ownerOrganisationId: "organisation_1",
      status: "active",
      metadata: { source: "test" },
    };
    const version: PortfolioTypeVersion = {
      id: "portfolio_type_version_1",
      portfolioTypeId: "portfolio_type_1",
      versionLabel: "2027 review layout",
      effectiveFrom: "2027-08-01T00:00:00.000Z",
      defaultLayout: { sections: ["career_history"] },
      defaultFolderRules: { requireReviewPeriodForPlacementFolders: true },
      defaultActivityTemplates: { enabledTypes: ["reflection"] },
      defaultPermissions: { supervisorCanComment: true },
      schema: { trainingLevels: ["CT1"] },
      publicationStatus: "published",
      publishedAt: "2026-06-30T10:00:00.000Z",
      publishedByUserId: "admin_1",
      metadata: { source: "test" },
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: { portfolio, activities: [] },
    });

    await repository.savePortfolioType(portfolioType);
    await repository.savePortfolioTypeVersion(version);

    expect(
      queries.some((query) => query.text.includes("insert into portfolio_types"))
    ).toBe(true);
    expect(
      queries.some((query) =>
        query.text.includes("insert into portfolio_type_versions")
      )
    ).toBe(true);
    await expect(repository.listPortfolioTypes("tenant_1")).resolves.toEqual([
      expect.objectContaining({
        id: "portfolio_type_1",
        name: "Psychiatry Trainee",
        ownerRoleKey: "trainee",
        status: "active",
      }),
    ]);
    await expect(
      repository.listPortfolioTypeVersions("portfolio_type_1")
    ).resolves.toEqual([
      expect.objectContaining({
        id: "portfolio_type_version_1",
        versionLabel: "2027 review layout",
        publicationStatus: "published",
        defaultFolderRules: { requireReviewPeriodForPlacementFolders: true },
      }),
    ]);
  });

  it("persists and hydrates activity templates through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      portfolioTypeId: "portfolio_type_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const template: ActivityTemplate = {
      id: "activity_template_1",
      tenantId: "tenant_1",
      portfolioTypeId: "portfolio_type_1",
      name: "Structured Reflection",
      activityType: "reflection",
      description: "Reflective practice template.",
      iconKey: "notebook-pen",
      ownerOrganisationId: "organisation_1",
      status: "active",
      metadata: { source: "test" },
    };
    const version: ActivityTemplateVersion = {
      id: "activity_template_version_1",
      activityTemplateId: "activity_template_1",
      versionLabel: "2027 structured reflection",
      effectiveFrom: "2027-08-01T00:00:00.000Z",
      schema: { fields: ["reflectionFocus", "summary"] },
      publicationStatus: "published",
      publishedAt: "2026-06-30T10:30:00.000Z",
      publishedByUserId: "admin_1",
      metadata: { source: "test" },
    };
    const rule: ActivityTemplateVisibilityRule = {
      id: "activity_template_visibility_rule_1",
      activityTemplateVersionId: "activity_template_version_1",
      roleKey: "trainee",
      canCreate: true,
      canView: true,
      canEditBeforeSubmit: true,
      canComment: false,
      canMapToCurriculum: true,
      constraints: { draftPrivateByDefault: true },
      status: "active",
      metadata: { source: "test" },
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: { portfolio, activities: [] },
    });

    await repository.saveActivityTemplate(template);
    await repository.saveActivityTemplateVersion(version);
    await repository.saveActivityTemplateVisibilityRule(rule);

    expect(
      queries.some((query) => query.text.includes("insert into activity_templates"))
    ).toBe(true);
    expect(
      queries.some((query) =>
        query.text.includes("insert into activity_template_versions")
      )
    ).toBe(true);
    expect(
      queries.some((query) =>
        query.text.includes("insert into activity_template_visibility_rules")
      )
    ).toBe(true);
    await expect(repository.listActivityTemplates("tenant_1")).resolves.toEqual([
      expect.objectContaining({
        id: "activity_template_1",
        name: "Structured Reflection",
        activityType: "reflection",
        status: "active",
      }),
    ]);
    await expect(
      repository.listActivityTemplateVersions("activity_template_1")
    ).resolves.toEqual([
      expect.objectContaining({
        id: "activity_template_version_1",
        versionLabel: "2027 structured reflection",
        publicationStatus: "published",
        schema: { fields: ["reflectionFocus", "summary"] },
      }),
    ]);
    await expect(
      repository.listActivityTemplateVisibilityRules(
        "activity_template_version_1",
      )
    ).resolves.toEqual([
      expect.objectContaining({
        roleKey: "trainee",
        canCreate: true,
        canMapToCurriculum: true,
        constraints: { draftPrivateByDefault: true },
      }),
    ]);
  });

  it("persists and hydrates folder review setup through Postgres adapters", async () => {
    const { createEvidenceRepository } = await import("../repo/index.js");
    const portfolio: Portfolio = {
      id: "portfolio_1",
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      title: "Portfolio",
      status: "active",
      visibility: "supervised",
    };
    const stage: TrainingStage = {
      id: "stage_1",
      portfolioId: "portfolio_1",
      code: "CT1",
      title: "Core Training Year 1",
      startsOn: "2026-08-05",
      endsOn: "2027-08-03",
      ltftPercent: 100,
      status: "active",
      metadata: { source: "test" },
    };
    const folder: PortfolioFolder = {
      id: "folder_1",
      portfolioId: "portfolio_1",
      trainingStageId: "stage_1",
      folderType: "placement",
      name: "Liaison psychiatry placement folder",
      description: "Placement folder.",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03",
      sortOrder: 20,
      includedInReviewsByDefault: true,
      status: "active",
      metadata: { source: "test" },
    };
    const period: ReviewPeriod = {
      id: "period_1",
      portfolioId: "portfolio_1",
      trainingStageId: "stage_1",
      folderId: "folder_1",
      name: "Liaison placement review",
      reviewType: "placement",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03",
      lockStatus: "open",
      metadata: { source: "test" },
    };
    const repository = createEvidenceRepository({
      databaseUrl: "postgres://example/eportfolio",
      fallback: { portfolio, activities: [] },
    });

    await repository.saveTrainingStage(stage);
    await repository.savePortfolioFolder(folder);
    await repository.saveReviewPeriod(period);

    expect(
      queries.some((query) => query.text.includes("insert into training_stages"))
    ).toBe(true);
    expect(
      queries.some((query) => query.text.includes("insert into portfolio_folders"))
    ).toBe(true);
    expect(
      queries.some((query) => query.text.includes("insert into review_periods"))
    ).toBe(true);

    expect(await repository.listTrainingStages("portfolio_1")).toEqual([
      expect.objectContaining({
        code: "CT1",
        title: "Core Training Year 1",
        status: "active",
      }),
    ]);
    expect(await repository.listPortfolioFolders("portfolio_1")).toEqual([
      expect.objectContaining({
        name: "Liaison psychiatry placement folder",
        folderType: "placement",
        includedInReviewsByDefault: true,
      }),
    ]);
    expect(await repository.listReviewPeriods("portfolio_1")).toEqual([
      expect.objectContaining({
        name: "Liaison placement review",
        reviewType: "placement",
        lockStatus: "open",
      }),
    ]);
  });
});
