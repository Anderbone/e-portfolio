import { describe, expect, it } from "vitest";
import { createPortfolioFromProgramme } from "../../evidence/service/index.js";
import {
  createAssessmentCaseLink,
  createAssessmentReminder,
  createAssessmentRequest,
  createAssessmentRequestEvent,
  createFormCurriculumMapping,
  createFormSignature,
  createFormSubmissionRevision,
  markAssessmentReminderSent,
  submitExternalAssessment,
} from "../service/index.js";

describe("external assessment submission", () => {
  it("submits a token request exactly once and creates locked WPBA evidence", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });
    const request = createAssessmentRequest({
      tenantId: "tenant_1",
      portfolio,
      assessmentTypeId: "CBD",
      placementId: "placement_1",
      caseLogActivityId: "case_log_activity_1",
      requestedByUserId: "trainee_1",
      assessorUserId: "assessor_1",
      assessorEmail: "assessor@example.com",
      assessorName: "Dr Assessor",
      assessorRoleLabel: "External assessor",
      requestMessage: "Please complete this WPBA.",
      dueAt: new Date("2026-06-25T00:00:00Z"),
      token: "secret-token",
      expiresAt: new Date("2026-07-01T00:00:00Z")
    });
    expect(request).toMatchObject({
      placementId: "placement_1",
      caseLogActivityId: "case_log_activity_1",
      assessorUserId: "assessor_1",
      assessorRoleLabel: "External assessor",
      requestMessage: "Please complete this WPBA.",
      dueAt: new Date("2026-06-25T00:00:00Z"),
    });

    const result = submitExternalAssessment({
      request,
      token: "secret-token",
      formTemplateVersionId: "form_version_1",
      answers: [{ fieldKey: "rating", value: { value: "meets_expectations" } }],
      now: new Date("2026-06-29T12:00:00Z")
    });

    expect(result.request.status).toBe("submitted");
    expect(result.submission.status).toBe("locked");
    expect(result.submission).toMatchObject({
      activityId: result.activity.id,
      lockedByUserId: "trainee_1",
      metadata: {
        source: "external_assessment",
        assessmentTypeId: "CBD",
      },
    });
    expect(result.submission.answers[0]).toMatchObject({
      fieldKey: "rating",
      valueTextSearch: "meets_expectations",
      answeredByUserId: "trainee_1",
      answeredAt: new Date("2026-06-29T12:00:00Z"),
      metadata: {},
    });
    expect(result.activity).toMatchObject({
      activityType: "wpba",
      portfolioId: portfolio.id,
      submissionStatus: "locked",
      visibility: "supervisor_visible"
    });
    expect(() =>
      submitExternalAssessment({
        request: result.request,
        token: "secret-token",
        formTemplateVersionId: "form_version_1",
        answers: [],
        now: new Date("2026-06-29T12:01:00Z")
      })
    ).toThrow("Assessment request has already been submitted.");
  });

  it("creates validated form curriculum mappings", () => {
    expect(
      createFormCurriculumMapping({
        formSubmissionId: "form_submission_1",
        curriculumNodeId: " hlo2 ",
        mappedByUserId: "supervisor_1",
        status: "verified",
        metadata: { source: "test" },
      }),
    ).toMatchObject({
      formSubmissionId: "form_submission_1",
      curriculumNodeId: "hlo2",
      mappedByUserId: "supervisor_1",
      status: "verified",
      metadata: { source: "test" },
    });

    expect(() =>
      createFormCurriculumMapping({
        formSubmissionId: "form_submission_1",
        curriculumNodeId: "",
      }),
    ).toThrow("Form curriculum mapping node id is required.");
  });

  it("creates assessment request lifecycle events", () => {
    expect(
      createAssessmentRequestEvent({
        assessmentRequestId: " assessment_request_1 ",
        eventType: "submitted",
        actorUserId: "assessor_1",
        eventAt: new Date("2026-06-29T12:00:00Z"),
        metadata: { formSubmissionId: "form_submission_1" },
      }),
    ).toMatchObject({
      assessmentRequestId: "assessment_request_1",
      eventType: "submitted",
      actorUserId: "assessor_1",
      eventAt: new Date("2026-06-29T12:00:00Z"),
      metadata: { formSubmissionId: "form_submission_1" },
    });

    expect(() =>
      createAssessmentRequestEvent({
        assessmentRequestId: "",
        eventType: "created",
      }),
    ).toThrow("Assessment request event request id is required.");
  });

  it("creates and sends assessment reminders", () => {
    const reminder = createAssessmentReminder({
      assessmentRequestId: " assessment_request_1 ",
      reminderType: "manual",
      scheduledAt: new Date("2026-06-30T09:00:00Z"),
      metadata: { source: "test" },
    });
    expect(reminder).toMatchObject({
      assessmentRequestId: "assessment_request_1",
      reminderType: "manual",
      scheduledAt: new Date("2026-06-30T09:00:00Z"),
      status: "pending",
      metadata: { source: "test" },
    });

    const sent = markAssessmentReminderSent({
      reminder,
      sentAt: new Date("2026-06-30T10:00:00Z"),
      sentByUserId: "trainee_1",
    });
    expect(sent).toMatchObject({
      status: "sent",
      sentAt: new Date("2026-06-30T10:00:00Z"),
      sentByUserId: "trainee_1",
    });
    expect(() => markAssessmentReminderSent({ reminder: sent })).toThrow(
      "Assessment reminder has already been sent.",
    );
    expect(() =>
      createAssessmentReminder({
        assessmentRequestId: "",
        reminderType: "manual",
        scheduledAt: new Date("2026-06-30T09:00:00Z"),
      }),
    ).toThrow("Assessment reminder request id is required.");
  });

  it("creates validated assessment case links", () => {
    expect(
      createAssessmentCaseLink({
        assessmentRequestId: " assessment_request_1 ",
        caseLogActivityId: " case_log_activity_1 ",
        linkedByUserId: "trainee_1",
        metadata: { source: "test" },
      }),
    ).toMatchObject({
      assessmentRequestId: "assessment_request_1",
      caseLogActivityId: "case_log_activity_1",
      linkedByUserId: "trainee_1",
      status: "active",
      metadata: { source: "test" },
    });

    expect(() =>
      createAssessmentCaseLink({
        assessmentRequestId: "",
        caseLogActivityId: "case_log_activity_1",
      }),
    ).toThrow("Assessment case link request id is required.");
    expect(() =>
      createAssessmentCaseLink({
        assessmentRequestId: "assessment_request_1",
        caseLogActivityId: "",
      }),
    ).toThrow("Assessment case link activity id is required.");
  });

  it("creates attributed form submission revisions", () => {
    expect(
      createFormSubmissionRevision({
        formSubmissionId: " form_submission_1 ",
        revisionNumber: 1,
        changedByUserId: " trainee_1 ",
        changeType: "submit",
        after: { status: "locked" },
        reason: " Submitted. ",
        createdAt: new Date("2026-06-29T12:00:00Z"),
        metadata: { source: "test" },
      }),
    ).toMatchObject({
      formSubmissionId: "form_submission_1",
      revisionNumber: 1,
      changedByUserId: "trainee_1",
      changeType: "submit",
      before: {},
      after: { status: "locked" },
      reason: "Submitted.",
      createdAt: new Date("2026-06-29T12:00:00Z"),
      metadata: { source: "test" },
    });

    expect(() =>
      createFormSubmissionRevision({
        formSubmissionId: "form_submission_1",
        revisionNumber: 0,
        changedByUserId: "trainee_1",
        changeType: "submit",
      }),
    ).toThrow("Form submission revision number must be a positive integer.");
  });

  it("creates hashed form signatures", () => {
    const signature = createFormSignature({
      formSubmissionId: " form_submission_1 ",
      signerUserId: " trainee_1 ",
      signerRole: " trainee ",
      signatureMeaning: "author",
      signedAt: new Date("2026-06-29T12:00:00Z"),
      metadata: { source: "test" },
    });

    expect(signature).toMatchObject({
      formSubmissionId: "form_submission_1",
      signerUserId: "trainee_1",
      signerRole: "trainee",
      signatureMeaning: "author",
      signedAt: new Date("2026-06-29T12:00:00Z"),
      metadata: { source: "test" },
    });
    expect(signature.signatureHash).toHaveLength(64);
    expect(() =>
      createFormSignature({
        formSubmissionId: "",
        signerRole: "trainee",
        signatureMeaning: "author",
      }),
    ).toThrow("Form signature submission id is required.");
  });
});
