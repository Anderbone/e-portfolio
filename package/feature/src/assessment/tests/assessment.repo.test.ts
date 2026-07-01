import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Activity } from "../../evidence/types/index.js";
import type {
  AssessmentCaseLink,
  AssessmentReminder,
  AssessmentRequest,
  AssessmentRequestEvent,
  AssessmentType,
  AssessmentTypeVersion,
  FormCalculationRule,
  FormField,
  FormFieldOption,
  FormCurriculumMapping,
  FormSignature,
  FormSection,
  FormTemplate,
  FormTemplateVersion,
  FormSubmission,
  FormSubmissionRevision,
} from "../types/index.js";

const { queries, fakePool } = vi.hoisted(() => {
  const queryLog: { text: string; params?: unknown[] }[] = [];
  return {
    queries: queryLog,
    fakePool: {
      async query(text: string, params?: unknown[]) {
        queryLog.push({ text, params });
        if (text.includes("select portfolio_id")) {
          return { rows: [{ portfolio_id: "portfolio_1" }] };
        }
        if (text.includes("from assessment_request_events")) {
          return {
            rows: [
              {
                id: "assessment_request_event_1",
                assessment_request_id: "assessment_request_1",
                event_type: "submitted",
                actor_user_id: "assessor_1",
                event_at: "2026-08-20T12:00:00.000Z",
                metadata_jsonb: {
                  formSubmissionId: "form_submission_1",
                  status: "submitted",
                },
              },
            ],
          };
        }
        if (text.includes("insert into assessment_reminders")) {
          return {
            rows: [
              {
                id: params?.[0],
                assessment_request_id: params?.[1],
                reminder_type: params?.[2],
                scheduled_at: params?.[3],
                sent_at: params?.[4],
                sent_by_user_id: params?.[5],
                status: params?.[6],
                metadata_jsonb: params?.[7],
              },
            ],
          };
        }
        if (text.includes("from assessment_reminders")) {
          return {
            rows: [
              {
                id: "assessment_reminder_1",
                assessment_request_id: "assessment_request_1",
                reminder_type: "manual",
                scheduled_at: "2026-08-25T09:00:00.000Z",
                sent_at: "2026-08-25T10:00:00.000Z",
                sent_by_user_id: "trainee_1",
                status: "sent",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into assessment_case_links")) {
          return {
            rows: [
              {
                id: params?.[0],
                assessment_request_id: params?.[1],
                case_log_activity_id: params?.[2],
                linked_by_user_id: params?.[3],
                status: params?.[4],
                metadata_jsonb: params?.[5],
              },
            ],
          };
        }
        if (text.includes("from assessment_case_links")) {
          return {
            rows: [
              {
                id: "assessment_case_link_1",
                assessment_request_id: "assessment_request_1",
                case_log_activity_id: "case_log_activity_1",
                linked_by_user_id: "trainee_1",
                status: "active",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("from assessment_requests")) {
          return {
            rows: [
              {
                id: "assessment_request_1",
                tenant_id: "tenant_1",
                portfolio_id: "portfolio_1",
                trainee_user_id: "trainee_1",
                assessment_type_id: "assessment_type_1",
                placement_id: "placement_1",
                case_log_activity_id: "case_log_activity_1",
                requested_by_user_id: "trainee_1",
                assessor_user_id: "assessor_1",
                assessor_email: "assessor@example.com",
                assessor_name: "Dr Assessor",
                assessor_role_label: "External assessor",
                request_message: "Please complete this WPBA.",
                due_at: "2026-08-15T00:00:00.000Z",
                expires_at: "2026-08-30T00:00:00.000Z",
                status: "sent",
                token_hash: "token_hash_1",
                submitted_form_submission_id: null,
              },
            ],
          };
        }
        if (text.includes("from assessment_types")) {
          return {
            rows: [
              {
                id: "assessment_type_1",
                tenant_id: "tenant_1",
                code: "CBD",
                name: "Case Based Discussion",
                description: "Case based discussion WPBA assessment.",
                assessment_category: "clinical",
                form_template_id: "form_template_1",
                requires_case_log: true,
                allows_external_assessor: true,
                allows_trainee_initiated: true,
                allows_assessor_initiated: false,
                max_curriculum_mappings: 5,
                status: "active",
              },
            ],
          };
        }
        if (text.includes("from assessment_type_versions")) {
          return {
            rows: [
              {
                id: "assessment_type_version_1",
                assessment_type_id: "assessment_type_1",
                form_template_version_id: "form_template_version_1",
                effective_from: "2026-08-01T00:00:00.000Z",
                effective_to: null,
                rule_jsonb: {
                  requiresCaseLog: true,
                  maxCurriculumMappings: 5,
                },
                status: "active",
              },
            ],
          };
        }
        if (text.includes("from form_templates")) {
          return {
            rows: [
              {
                id: "form_template_1",
                tenant_id: "tenant_1",
                name: "Case Based Discussion",
                form_type: "wpba",
                description: "Default WPBA form",
                owner_organisation_id: "organisation_1",
                status: "active",
              },
            ],
          };
        }
        if (text.includes("from form_template_versions")) {
          return {
            rows: [
              {
                id: "form_template_version_1",
                form_template_id: "form_template_1",
                version_label: "2026.1",
                effective_from: "2026-08-01T00:00:00.000Z",
                effective_to: null,
                schema_jsonb: { fields: ["rating"] },
                print_schema_jsonb: { layout: "single_page" },
                publication_status: "published",
                published_at: "2026-08-01T09:00:00.000Z",
                published_by_user_id: "admin_1",
              },
            ],
          };
        }
        if (text.includes("from form_sections")) {
          return {
            rows: [
              {
                id: "form_section_1",
                form_template_version_id: "form_template_version_1",
                parent_section_id: null,
                key: "assessment_details",
                title: "Assessment details",
                description: "Core WPBA fields",
                sort_order: 1,
                visibility_rule_jsonb: { when: "always" },
              },
            ],
          };
        }
        if (text.includes("from form_fields")) {
          return {
            rows: [
              {
                id: "form_field_1",
                form_template_version_id: "form_template_version_1",
                section_id: "form_section_1",
                key: "rating",
                label: "Global rating",
                help_text: "Overall judgement",
                field_type: "rating",
                required: true,
                read_only_role_keys: ["trainee"],
                editable_role_keys: ["assessor", "external_assessor"],
                validation_jsonb: { min: 1, max: 5 },
                default_value_jsonb: { value: 3 },
                sort_order: 1,
              },
            ],
          };
        }
        if (text.includes("from form_field_options")) {
          return {
            rows: [
              {
                id: "form_field_option_1",
                form_field_id: "form_field_1",
                value: "5",
                label: "5",
                score: 5,
                sort_order: 5,
                active: true,
              },
            ],
          };
        }
        if (text.includes("from form_calculation_rules")) {
          return {
            rows: [
              {
                id: "form_calculation_rule_1",
                form_template_version_id: "form_template_version_1",
                rule_key: "global_rating_score",
                rule_type: "score",
                expression_jsonb: {
                  fieldKey: "rating",
                  source: "selected_option_score",
                },
                error_message: null,
                status: "active",
              },
            ],
          };
        }
        if (text.includes("insert into form_curriculum_mappings")) {
          return {
            rows: [
              {
                id: params?.[0],
                form_submission_id: params?.[1],
                curriculum_node_id: params?.[2],
                mapped_by_user_id: params?.[3],
                status: params?.[4],
                metadata_jsonb: params?.[5],
              },
            ],
          };
        }
        if (text.includes("from form_curriculum_mappings")) {
          return {
            rows: [
              {
                id: "form_mapping_1",
                form_submission_id: "form_submission_1",
                curriculum_node_id: "hlo2",
                mapped_by_user_id: "supervisor_1",
                status: "verified",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into form_submission_revisions")) {
          return {
            rows: [
              {
                id: params?.[0],
                form_submission_id: params?.[1],
                revision_number: params?.[2],
                changed_by_user_id: params?.[3],
                change_type: params?.[4],
                before_jsonb: params?.[5],
                after_jsonb: params?.[6],
                reason: params?.[7],
                created_at: params?.[8],
                metadata_jsonb: params?.[9],
              },
            ],
          };
        }
        if (text.includes("from form_submission_revisions")) {
          return {
            rows: [
              {
                id: "form_submission_revision_1",
                form_submission_id: "form_submission_1",
                revision_number: 1,
                changed_by_user_id: "trainee_1",
                change_type: "submit",
                before_jsonb: {},
                after_jsonb: { status: "locked" },
                reason: "External assessment submitted.",
                created_at: "2026-08-20T12:00:00.000Z",
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        if (text.includes("insert into form_signatures")) {
          return {
            rows: [
              {
                id: params?.[0],
                form_submission_id: params?.[1],
                signer_user_id: params?.[2],
                signer_role: params?.[3],
                signature_meaning: params?.[4],
                signed_at: params?.[5],
                ip_address: params?.[6],
                signature_hash: params?.[7],
                revoked_at: params?.[8],
                revoke_reason: params?.[9],
                metadata_jsonb: params?.[10],
              },
            ],
          };
        }
        if (text.includes("from form_signatures")) {
          return {
            rows: [
              {
                id: "form_signature_1",
                form_submission_id: "form_submission_1",
                signer_user_id: "trainee_1",
                signer_role: "trainee",
                signature_meaning: "author",
                signed_at: "2026-08-20T12:00:00.000Z",
                ip_address: "127.0.0.1",
                signature_hash: "signature_hash_1",
                revoked_at: null,
                revoke_reason: null,
                metadata_jsonb: { source: "test" },
              },
            ],
          };
        }
        return { rows: [] };
      },
    },
  };
});

vi.mock("@eportfolio/db", () => ({
  createPool: vi.fn(() => fakePool),
}));

describe("assessment repository form curriculum mappings", () => {
  beforeEach(() => {
    queries.length = 0;
  });

  it("persists and hydrates form curriculum mappings through Postgres adapters", async () => {
    const { createAssessmentRepo } = await import("../repo/index.js");
    const mapping: FormCurriculumMapping = {
      id: "form_mapping_1",
      formSubmissionId: "form_submission_1",
      curriculumNodeId: "hlo2",
      mappedByUserId: "supervisor_1",
      status: "verified",
      metadata: { source: "test" },
    };
    const repo = createAssessmentRepo({
      databaseUrl: "postgres://example/eportfolio",
      requests: [] satisfies AssessmentRequest[],
      submissions: [] satisfies FormSubmission[],
      formCurriculumMappings: [],
      activities: [] satisfies Activity[],
    });

    await expect(
      repo.getFormSubmissionPortfolioId("form_submission_1"),
    ).resolves.toBe("portfolio_1");
    await repo.saveFormCurriculumMapping(mapping);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into form_curriculum_mappings"),
    );
    expect(insertQuery?.params).toEqual([
      "form_mapping_1",
      "form_submission_1",
      "hlo2",
      "supervisor_1",
      "verified",
      { source: "test" },
    ]);

    await expect(
      repo.listFormCurriculumMappings("form_submission_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "form_mapping_1",
        formSubmissionId: "form_submission_1",
        curriculumNodeId: "hlo2",
        mappedByUserId: "supervisor_1",
        status: "verified",
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates form submission revisions through Postgres adapters", async () => {
    const { createAssessmentRepo } = await import("../repo/index.js");
    const createdAt = new Date("2026-08-20T12:00:00.000Z");
    const revision: FormSubmissionRevision = {
      id: "form_submission_revision_1",
      formSubmissionId: "form_submission_1",
      revisionNumber: 1,
      changedByUserId: "trainee_1",
      changeType: "submit",
      before: {},
      after: { status: "locked" },
      reason: "External assessment submitted.",
      createdAt,
      metadata: { source: "test" },
    };
    const repo = createAssessmentRepo({
      databaseUrl: "postgres://example/eportfolio",
      requests: [] satisfies AssessmentRequest[],
      submissions: [] satisfies FormSubmission[],
      formSubmissionRevisions: [],
      activities: [] satisfies Activity[],
    });

    await repo.saveFormSubmissionRevision(revision);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into form_submission_revisions"),
    );
    expect(insertQuery?.params).toEqual([
      "form_submission_revision_1",
      "form_submission_1",
      1,
      "trainee_1",
      "submit",
      {},
      { status: "locked" },
      "External assessment submitted.",
      createdAt,
      { source: "test" },
    ]);

    await expect(
      repo.listFormSubmissionRevisions("form_submission_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "form_submission_revision_1",
        formSubmissionId: "form_submission_1",
        revisionNumber: 1,
        changedByUserId: "trainee_1",
        changeType: "submit",
        after: { status: "locked" },
        reason: "External assessment submitted.",
        createdAt,
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates form signatures through Postgres adapters", async () => {
    const { createAssessmentRepo } = await import("../repo/index.js");
    const signedAt = new Date("2026-08-20T12:00:00.000Z");
    const signature: FormSignature = {
      id: "form_signature_1",
      formSubmissionId: "form_submission_1",
      signerUserId: "trainee_1",
      signerRole: "trainee",
      signatureMeaning: "author",
      signedAt,
      ipAddress: "127.0.0.1",
      signatureHash: "signature_hash_1",
      metadata: { source: "test" },
    };
    const repo = createAssessmentRepo({
      databaseUrl: "postgres://example/eportfolio",
      requests: [] satisfies AssessmentRequest[],
      submissions: [] satisfies FormSubmission[],
      formSignatures: [],
      activities: [] satisfies Activity[],
    });

    await repo.saveFormSignature(signature);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into form_signatures"),
    );
    expect(insertQuery?.params).toEqual([
      "form_signature_1",
      "form_submission_1",
      "trainee_1",
      "trainee",
      "author",
      signedAt,
      "127.0.0.1",
      "signature_hash_1",
      null,
      null,
      { source: "test" },
    ]);

    await expect(repo.listFormSignatures("form_submission_1")).resolves.toEqual([
      expect.objectContaining({
        id: "form_signature_1",
        formSubmissionId: "form_submission_1",
        signerUserId: "trainee_1",
        signerRole: "trainee",
        signatureMeaning: "author",
        signedAt,
        ipAddress: "127.0.0.1",
        signatureHash: "signature_hash_1",
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates assessment request detail fields through Postgres adapters", async () => {
    const { createAssessmentRepo } = await import("../repo/index.js");
    const repo = createAssessmentRepo({
      databaseUrl: "postgres://example/eportfolio",
      requests: [] satisfies AssessmentRequest[],
      submissions: [] satisfies FormSubmission[],
      activities: [] satisfies Activity[],
    });
    const request: AssessmentRequest = {
      id: "assessment_request_1",
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      traineeUserId: "trainee_1",
      assessmentTypeId: "assessment_type_1",
      placementId: "placement_1",
      caseLogActivityId: "case_log_activity_1",
      requestedByUserId: "trainee_1",
      assessorUserId: "assessor_1",
      assessorEmail: "assessor@example.com",
      assessorName: "Dr Assessor",
      assessorRoleLabel: "External assessor",
      requestMessage: "Please complete this WPBA.",
      dueAt: new Date("2026-08-15T00:00:00.000Z"),
      expiresAt: new Date("2026-08-30T00:00:00.000Z"),
      status: "sent",
      tokenHash: "token_hash_1",
    };

    await repo.saveRequest(request);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into assessment_requests"),
    );
    expect(insertQuery?.params).toEqual([
      "assessment_request_1",
      "tenant_1",
      "portfolio_1",
      "trainee_1",
      "assessment_type_1",
      "placement_1",
      "case_log_activity_1",
      "trainee_1",
      "assessor_1",
      "assessor@example.com",
      "Dr Assessor",
      "External assessor",
      "Please complete this WPBA.",
      new Date("2026-08-15T00:00:00.000Z"),
      new Date("2026-08-30T00:00:00.000Z"),
      "sent",
      "token_hash_1",
    ]);

    await expect(repo.listRequests("portfolio_1")).resolves.toEqual([
      expect.objectContaining({
        id: "assessment_request_1",
        placementId: "placement_1",
        caseLogActivityId: "case_log_activity_1",
        assessorUserId: "assessor_1",
        assessorRoleLabel: "External assessor",
        requestMessage: "Please complete this WPBA.",
        dueAt: new Date("2026-08-15T00:00:00.000Z"),
      }),
    ]);
  });

  it("persists and hydrates assessment request events through Postgres adapters", async () => {
    const { createAssessmentRepo } = await import("../repo/index.js");
    const repo = createAssessmentRepo({
      databaseUrl: "postgres://example/eportfolio",
      requests: [] satisfies AssessmentRequest[],
      requestEvents: [] satisfies AssessmentRequestEvent[],
      submissions: [] satisfies FormSubmission[],
      activities: [] satisfies Activity[],
    });
    const event: AssessmentRequestEvent = {
      id: "assessment_request_event_1",
      assessmentRequestId: "assessment_request_1",
      eventType: "submitted",
      actorUserId: "assessor_1",
      eventAt: new Date("2026-08-20T12:00:00.000Z"),
      metadata: {
        formSubmissionId: "form_submission_1",
        status: "submitted",
      },
    };

    await repo.saveRequestEvent(event);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into assessment_request_events"),
    );
    expect(insertQuery?.params).toEqual([
      "assessment_request_event_1",
      "assessment_request_1",
      "submitted",
      "assessor_1",
      new Date("2026-08-20T12:00:00.000Z"),
      {
        formSubmissionId: "form_submission_1",
        status: "submitted",
      },
    ]);

    await expect(
      repo.listRequestEvents("assessment_request_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "assessment_request_event_1",
        assessmentRequestId: "assessment_request_1",
        eventType: "submitted",
        actorUserId: "assessor_1",
        eventAt: new Date("2026-08-20T12:00:00.000Z"),
        metadata: {
          formSubmissionId: "form_submission_1",
          status: "submitted",
        },
      }),
    ]);
  });

  it("persists and hydrates assessment reminders through Postgres adapters", async () => {
    const { createAssessmentRepo } = await import("../repo/index.js");
    const repo = createAssessmentRepo({
      databaseUrl: "postgres://example/eportfolio",
      requests: [] satisfies AssessmentRequest[],
      reminders: [] satisfies AssessmentReminder[],
      submissions: [] satisfies FormSubmission[],
      activities: [] satisfies Activity[],
    });
    const reminder: AssessmentReminder = {
      id: "assessment_reminder_1",
      assessmentRequestId: "assessment_request_1",
      reminderType: "manual",
      scheduledAt: new Date("2026-08-25T09:00:00.000Z"),
      sentAt: new Date("2026-08-25T10:00:00.000Z"),
      sentByUserId: "trainee_1",
      status: "sent",
      metadata: { source: "test" },
    };

    await repo.saveReminder(reminder);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into assessment_reminders"),
    );
    expect(insertQuery?.params).toEqual([
      "assessment_reminder_1",
      "assessment_request_1",
      "manual",
      new Date("2026-08-25T09:00:00.000Z"),
      new Date("2026-08-25T10:00:00.000Z"),
      "trainee_1",
      "sent",
      { source: "test" },
    ]);

    await expect(repo.listReminders("assessment_request_1")).resolves.toEqual([
      expect.objectContaining({
        id: "assessment_reminder_1",
        assessmentRequestId: "assessment_request_1",
        reminderType: "manual",
        scheduledAt: new Date("2026-08-25T09:00:00.000Z"),
        sentAt: new Date("2026-08-25T10:00:00.000Z"),
        sentByUserId: "trainee_1",
        status: "sent",
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists and hydrates assessment case links through Postgres adapters", async () => {
    const { createAssessmentRepo } = await import("../repo/index.js");
    const repo = createAssessmentRepo({
      databaseUrl: "postgres://example/eportfolio",
      requests: [] satisfies AssessmentRequest[],
      caseLinks: [] satisfies AssessmentCaseLink[],
      submissions: [] satisfies FormSubmission[],
      activities: [] satisfies Activity[],
    });
    const caseLink: AssessmentCaseLink = {
      id: "assessment_case_link_1",
      assessmentRequestId: "assessment_request_1",
      caseLogActivityId: "case_log_activity_1",
      linkedByUserId: "trainee_1",
      status: "active",
      metadata: { source: "test" },
    };

    await repo.saveCaseLink(caseLink);
    const insertQuery = queries.find((query) =>
      query.text.includes("insert into assessment_case_links"),
    );
    expect(insertQuery?.params).toEqual([
      "assessment_case_link_1",
      "assessment_request_1",
      "case_log_activity_1",
      "trainee_1",
      "active",
      { source: "test" },
    ]);

    await expect(repo.listCaseLinks("assessment_request_1")).resolves.toEqual([
      expect.objectContaining({
        id: "assessment_case_link_1",
        assessmentRequestId: "assessment_request_1",
        caseLogActivityId: "case_log_activity_1",
        linkedByUserId: "trainee_1",
        status: "active",
        metadata: { source: "test" },
      }),
    ]);
  });

  it("persists form submission and answer detail fields through Postgres adapters", async () => {
    const { createAssessmentRepo } = await import("../repo/index.js");
    const repo = createAssessmentRepo({
      databaseUrl: "postgres://example/eportfolio",
      requests: [] satisfies AssessmentRequest[],
      submissions: [] satisfies FormSubmission[],
      activities: [] satisfies Activity[],
    });
    const submittedAt = new Date("2026-08-20T12:00:00.000Z");
    const request: AssessmentRequest = {
      id: "assessment_request_1",
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      traineeUserId: "trainee_1",
      assessmentTypeId: "assessment_type_1",
      requestedByUserId: "trainee_1",
      assessorEmail: "assessor@example.com",
      expiresAt: new Date("2026-08-30T00:00:00.000Z"),
      status: "submitted",
      tokenHash: "token_hash_1",
      submittedFormSubmissionId: "form_submission_1",
    };
    const activity: Activity = {
      id: "activity_1",
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      creatorUserId: "trainee_1",
      ownerUserId: "trainee_1",
      activityType: "wpba",
      title: "Completed assessment assessment_type_1",
      body: { formSubmissionId: "form_submission_1" },
      visibility: "supervisor_visible",
      submissionStatus: "locked",
      redactionStatus: "not_checked",
      tagIds: [],
      fileIds: [],
      curriculumNodeIds: [],
    };
    const submission: FormSubmission = {
      id: "form_submission_1",
      tenantId: "tenant_1",
      formTemplateVersionId: "form_template_version_1",
      portfolioId: "portfolio_1",
      subjectUserId: "trainee_1",
      completedByUserId: "assessor_1",
      assessmentRequestId: "assessment_request_1",
      activityId: "activity_1",
      status: "locked",
      answers: [
        {
          id: "form_answer_1",
          fieldKey: "rating",
          value: { value: "meets_expectations" },
          valueTextSearch: "meets_expectations",
          answeredByUserId: "assessor_1",
          answeredAt: submittedAt,
          metadata: { source: "test" },
        },
      ],
      submittedAt,
      lockedAt: submittedAt,
      lockedByUserId: "assessor_1",
      metadata: { source: "test" },
      activity,
    };

    await repo.saveSubmitted({ request, submission, activity });
    const submissionInsert = queries.find((query) =>
      query.text.includes("insert into form_submissions"),
    );
    expect(submissionInsert?.params).toEqual([
      "form_submission_1",
      "tenant_1",
      "form_template_version_1",
      "portfolio_1",
      "trainee_1",
      "assessor_1",
      "activity_1",
      "assessment_request_1",
      "locked",
      submittedAt,
      submittedAt,
      "assessor_1",
      null,
      null,
      { source: "test" },
    ]);

    const answerInsert = queries.find((query) =>
      query.text.includes("insert into form_answers"),
    );
    expect(answerInsert?.params).toEqual([
      "form_answer_1",
      "form_submission_1",
      "rating",
      { value: "meets_expectations" },
      "meets_expectations",
      "assessor_1",
      submittedAt,
      { source: "test" },
    ]);
  });

  it("hydrates form templates and versions through Postgres adapters", async () => {
    const { createAssessmentRepo } = await import("../repo/index.js");
    const repo = createAssessmentRepo({
      databaseUrl: "postgres://example/eportfolio",
      requests: [] satisfies AssessmentRequest[],
      submissions: [] satisfies FormSubmission[],
      assessmentTypes: [] satisfies AssessmentType[],
      assessmentTypeVersions: [] satisfies AssessmentTypeVersion[],
      formTemplates: [] satisfies FormTemplate[],
      formTemplateVersions: [] satisfies FormTemplateVersion[],
      formSections: [] satisfies FormSection[],
      formFields: [] satisfies FormField[],
      formFieldOptions: [] satisfies FormFieldOption[],
      formCalculationRules: [] satisfies FormCalculationRule[],
      activities: [] satisfies Activity[],
    });

    await expect(repo.listAssessmentTypes("tenant_1")).resolves.toEqual([
      expect.objectContaining({
        id: "assessment_type_1",
        tenantId: "tenant_1",
        code: "CBD",
        name: "Case Based Discussion",
        description: "Case based discussion WPBA assessment.",
        assessmentCategory: "clinical",
        formTemplateId: "form_template_1",
        requiresCaseLog: true,
        allowsExternalAssessor: true,
        allowsTraineeInitiated: true,
        allowsAssessorInitiated: false,
        maxCurriculumMappings: 5,
        status: "active",
      }),
    ]);
    await expect(
      repo.listAssessmentTypeVersions("assessment_type_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "assessment_type_version_1",
        assessmentTypeId: "assessment_type_1",
        formTemplateVersionId: "form_template_version_1",
        effectiveFrom: "2026-08-01T00:00:00.000Z",
        rule: {
          requiresCaseLog: true,
          maxCurriculumMappings: 5,
        },
        status: "active",
      }),
    ]);
    await expect(repo.listFormTemplates("tenant_1")).resolves.toEqual([
      expect.objectContaining({
        id: "form_template_1",
        tenantId: "tenant_1",
        name: "Case Based Discussion",
        formType: "wpba",
        description: "Default WPBA form",
        ownerOrganisationId: "organisation_1",
        status: "active",
      }),
    ]);
    await expect(
      repo.listFormTemplateVersions("form_template_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "form_template_version_1",
        formTemplateId: "form_template_1",
        versionLabel: "2026.1",
        effectiveFrom: "2026-08-01T00:00:00.000Z",
        schema: { fields: ["rating"] },
        printSchema: { layout: "single_page" },
        publicationStatus: "published",
        publishedAt: "2026-08-01T09:00:00.000Z",
        publishedByUserId: "admin_1",
      }),
    ]);
    await expect(
      repo.listFormSections("form_template_version_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "form_section_1",
        formTemplateVersionId: "form_template_version_1",
        key: "assessment_details",
        title: "Assessment details",
        description: "Core WPBA fields",
        sortOrder: 1,
        visibilityRule: { when: "always" },
      }),
    ]);
    await expect(repo.listFormFields("form_template_version_1")).resolves.toEqual([
      expect.objectContaining({
        id: "form_field_1",
        formTemplateVersionId: "form_template_version_1",
        sectionId: "form_section_1",
        key: "rating",
        label: "Global rating",
        helpText: "Overall judgement",
        fieldType: "rating",
        required: true,
        readOnlyRoleKeys: ["trainee"],
        editableRoleKeys: ["assessor", "external_assessor"],
        validation: { min: 1, max: 5 },
        defaultValue: { value: 3 },
        sortOrder: 1,
      }),
    ]);
    await expect(
      repo.listFormFieldOptions("form_template_version_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "form_field_option_1",
        formFieldId: "form_field_1",
        value: "5",
        label: "5",
        score: 5,
        sortOrder: 5,
        active: true,
      }),
    ]);
    await expect(
      repo.listFormCalculationRules("form_template_version_1"),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "form_calculation_rule_1",
        formTemplateVersionId: "form_template_version_1",
        ruleKey: "global_rating_score",
        ruleType: "score",
        expression: {
          fieldKey: "rating",
          source: "selected_option_score",
        },
        status: "active",
      }),
    ]);
  });
});
