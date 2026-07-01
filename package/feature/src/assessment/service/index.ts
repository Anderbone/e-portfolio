import { createHash, randomUUID } from "node:crypto";
import {
  assessmentFeatureName,
  type AssessmentCaseLink,
  type AssessmentReminder,
  type AssessmentRequest,
  type AssessmentRequestEvent,
  type FormAnswer,
  type FormCurriculumMapping,
  type FormSignature,
  type FormSubmission,
  type FormSubmissionRevision,
} from "../types/index.js";
import type { Activity, Portfolio } from "../../evidence/types/index.js";

export function createAssessmentService() {
  return {
    feature: assessmentFeatureName,
    createAssessmentRequest,
    createAssessmentRequestEvent,
    createAssessmentReminder,
    createAssessmentCaseLink,
    markAssessmentReminderSent,
    submitExternalAssessment,
    createFormCurriculumMapping,
    createFormSignature,
    createFormSubmissionRevision,
    hashAssessmentToken
  };
}

export function createAssessmentRequest(input: {
  tenantId: string;
  portfolio: Portfolio;
  assessmentTypeId: string;
  placementId?: string;
  caseLogActivityId?: string;
  requestedByUserId: string;
  assessorUserId?: string;
  assessorEmail: string;
  assessorName?: string;
  assessorRoleLabel?: string;
  requestMessage?: string;
  dueAt?: Date;
  token: string;
  expiresAt: Date;
}): AssessmentRequest {
  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    portfolioId: input.portfolio.id,
    traineeUserId: input.portfolio.ownerUserId,
    assessmentTypeId: input.assessmentTypeId,
    placementId: input.placementId,
    caseLogActivityId: input.caseLogActivityId,
    requestedByUserId: input.requestedByUserId,
    assessorUserId: input.assessorUserId,
    assessorEmail: input.assessorEmail,
    assessorName: input.assessorName,
    assessorRoleLabel: input.assessorRoleLabel,
    requestMessage: input.requestMessage,
    dueAt: input.dueAt,
    tokenHash: hashAssessmentToken(input.token),
    expiresAt: input.expiresAt,
    status: "sent"
  };
}

export function createAssessmentRequestEvent(input: {
  assessmentRequestId: string;
  eventType: AssessmentRequestEvent["eventType"];
  actorUserId?: string;
  eventAt?: Date;
  metadata?: Record<string, unknown>;
}): AssessmentRequestEvent {
  const assessmentRequestId = input.assessmentRequestId.trim();
  if (!assessmentRequestId) {
    throw new Error("Assessment request event request id is required.");
  }

  return {
    id: randomUUID(),
    assessmentRequestId,
    eventType: input.eventType,
    actorUserId: input.actorUserId,
    eventAt: input.eventAt ?? new Date(),
    metadata: input.metadata ?? {},
  };
}

export function createAssessmentReminder(input: {
  assessmentRequestId: string;
  reminderType: AssessmentReminder["reminderType"];
  scheduledAt: Date;
  metadata?: Record<string, unknown>;
}): AssessmentReminder {
  const assessmentRequestId = input.assessmentRequestId.trim();
  if (!assessmentRequestId) {
    throw new Error("Assessment reminder request id is required.");
  }

  return {
    id: randomUUID(),
    assessmentRequestId,
    reminderType: input.reminderType,
    scheduledAt: input.scheduledAt,
    status: "pending",
    metadata: input.metadata ?? {},
  };
}

export function markAssessmentReminderSent(input: {
  reminder: AssessmentReminder;
  sentAt?: Date;
  sentByUserId?: string;
}): AssessmentReminder {
  if (input.reminder.status === "sent") {
    throw new Error("Assessment reminder has already been sent.");
  }

  return {
    ...input.reminder,
    sentAt: input.sentAt ?? new Date(),
    sentByUserId: input.sentByUserId,
    status: "sent",
  };
}

export function createAssessmentCaseLink(input: {
  assessmentRequestId: string;
  caseLogActivityId: string;
  linkedByUserId?: string;
  status?: AssessmentCaseLink["status"];
  metadata?: Record<string, unknown>;
}): AssessmentCaseLink {
  const assessmentRequestId = input.assessmentRequestId.trim();
  const caseLogActivityId = input.caseLogActivityId.trim();
  if (!assessmentRequestId) {
    throw new Error("Assessment case link request id is required.");
  }
  if (!caseLogActivityId) {
    throw new Error("Assessment case link activity id is required.");
  }

  const status = input.status ?? "active";
  if (!["active", "pending", "archived", "retired"].includes(status)) {
    throw new Error("Assessment case link status is not supported.");
  }

  return {
    id: randomUUID(),
    assessmentRequestId,
    caseLogActivityId,
    linkedByUserId: input.linkedByUserId,
    status,
    metadata: input.metadata ?? {},
  };
}

export function submitExternalAssessment(input: {
  request: AssessmentRequest;
  token: string;
  formTemplateVersionId: string;
  completedByUserId?: string;
  answers: readonly FormAnswer[];
  now?: Date;
}): { request: AssessmentRequest; submission: FormSubmission; activity: Activity } {
  const now = input.now ?? new Date();

  if (input.request.status === "submitted") {
    throw new Error("Assessment request has already been submitted.");
  }

  if (input.request.status === "cancelled" || input.request.expiresAt <= now) {
    throw new Error("Assessment request is not active.");
  }

  if (input.request.tokenHash !== hashAssessmentToken(input.token)) {
    throw new Error("Assessment token is invalid.");
  }

  const submissionId = randomUUID();
  const activity = createWpbaActivity(input.request, submissionId, now);
  const completedByUserId = input.completedByUserId;
  const lockedByUserId = completedByUserId ?? input.request.requestedByUserId;
  const submission: FormSubmission = {
    id: submissionId,
    tenantId: input.request.tenantId,
    formTemplateVersionId: input.formTemplateVersionId,
    portfolioId: input.request.portfolioId,
    subjectUserId: input.request.traineeUserId,
    completedByUserId,
    assessmentRequestId: input.request.id,
    activityId: activity.id,
    status: "locked",
    answers: input.answers.map((answer) =>
      createSubmittedAnswer(answer, lockedByUserId, now),
    ),
    submittedAt: now,
    lockedAt: now,
    lockedByUserId,
    metadata: {
      source: "external_assessment",
      assessmentTypeId: input.request.assessmentTypeId,
    },
    activity
  };

  return {
    request: {
      ...input.request,
      status: "submitted",
      submittedFormSubmissionId: submission.id
    },
    submission,
    activity
  };
}

export function hashAssessmentToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createFormCurriculumMapping(input: {
  formSubmissionId: string;
  curriculumNodeId: string;
  mappedByUserId?: string;
  status?: FormCurriculumMapping["status"];
  metadata?: Record<string, unknown>;
}): FormCurriculumMapping {
  if (!input.formSubmissionId.trim()) {
    throw new Error("Form curriculum mapping submission id is required.");
  }
  if (!input.curriculumNodeId.trim()) {
    throw new Error("Form curriculum mapping node id is required.");
  }

  const status = input.status ?? "accepted";
  if (!["suggested", "accepted", "rejected", "verified", "retired"].includes(status)) {
    throw new Error("Form curriculum mapping status is not supported.");
  }

  return {
    id: randomUUID(),
    formSubmissionId: input.formSubmissionId,
    curriculumNodeId: input.curriculumNodeId.trim(),
    mappedByUserId: input.mappedByUserId,
    status,
    metadata: input.metadata ?? {},
  };
}

export function createFormSubmissionRevision(input: {
  formSubmissionId: string;
  revisionNumber: number;
  changedByUserId: string;
  changeType: FormSubmissionRevision["changeType"];
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  reason?: string;
  createdAt?: Date;
  metadata?: Record<string, unknown>;
}): FormSubmissionRevision {
  if (!input.formSubmissionId.trim()) {
    throw new Error("Form submission revision submission id is required.");
  }
  if (!Number.isInteger(input.revisionNumber) || input.revisionNumber < 1) {
    throw new Error("Form submission revision number must be a positive integer.");
  }
  if (!input.changedByUserId.trim()) {
    throw new Error("Form submission revision changed-by user id is required.");
  }
  if (!["draft_edit", "submit", "correction", "admin_unlock", "void"].includes(input.changeType)) {
    throw new Error("Form submission revision change type is not supported.");
  }

  return {
    id: randomUUID(),
    formSubmissionId: input.formSubmissionId.trim(),
    revisionNumber: input.revisionNumber,
    changedByUserId: input.changedByUserId.trim(),
    changeType: input.changeType,
    before: input.before ?? {},
    after: input.after ?? {},
    reason: input.reason?.trim() || undefined,
    createdAt: input.createdAt ?? new Date(),
    metadata: input.metadata ?? {},
  };
}

export function createFormSignature(input: {
  formSubmissionId: string;
  signerUserId?: string;
  signerRole: string;
  signatureMeaning: FormSignature["signatureMeaning"];
  signedAt?: Date;
  ipAddress?: string;
  revokedAt?: Date;
  revokeReason?: string;
  metadata?: Record<string, unknown>;
}): FormSignature {
  const formSubmissionId = input.formSubmissionId.trim();
  const signerRole = input.signerRole.trim();
  if (!formSubmissionId) {
    throw new Error("Form signature submission id is required.");
  }
  if (!signerRole) {
    throw new Error("Form signature signer role is required.");
  }
  if (!["author", "supervisor_approval", "panel_signoff", "trainee_acknowledgement"].includes(input.signatureMeaning)) {
    throw new Error("Form signature meaning is not supported.");
  }

  const signedAt = input.signedAt ?? new Date();
  const signerUserId = input.signerUserId?.trim() || undefined;
  return {
    id: randomUUID(),
    formSubmissionId,
    signerUserId,
    signerRole,
    signatureMeaning: input.signatureMeaning,
    signedAt,
    ipAddress: input.ipAddress?.trim() || undefined,
    signatureHash: hashFormSignature({
      formSubmissionId,
      signerUserId,
      signerRole,
      signatureMeaning: input.signatureMeaning,
      signedAt,
    }),
    revokedAt: input.revokedAt,
    revokeReason: input.revokeReason?.trim() || undefined,
    metadata: input.metadata ?? {},
  };
}

function createWpbaActivity(request: AssessmentRequest, submissionId: string, now: Date): Activity {
  return {
    id: randomUUID(),
    tenantId: request.tenantId,
    portfolioId: request.portfolioId,
    creatorUserId: request.requestedByUserId,
    ownerUserId: request.traineeUserId,
    activityType: "wpba",
    title: `Completed assessment ${request.assessmentTypeId}`,
    summary: `Submitted by ${request.assessorName ?? request.assessorEmail ?? "assessor"}`,
    body: { formSubmissionId: submissionId, submittedAt: now.toISOString() },
    visibility: "supervisor_visible",
    submissionStatus: "locked",
    redactionStatus: "not_checked",
    tagIds: [],
    fileIds: [],
    curriculumNodeIds: []
  };
}

function createSubmittedAnswer(
  answer: FormAnswer,
  answeredByUserId: string,
  answeredAt: Date,
): FormAnswer {
  return {
    ...answer,
    id: answer.id ?? randomUUID(),
    valueTextSearch: answer.valueTextSearch ?? textSearchFromValue(answer.value),
    answeredByUserId: answer.answeredByUserId ?? answeredByUserId,
    answeredAt: answer.answeredAt ?? answeredAt,
    metadata: answer.metadata ?? {},
  };
}

function textSearchFromValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(textSearchFromValue).filter(Boolean).join(" ");
  }
  if (typeof value === "object") {
    return Object.values(value)
      .map(textSearchFromValue)
      .filter(Boolean)
      .join(" ");
  }
  return "";
}

function hashFormSignature(input: {
  formSubmissionId: string;
  signerUserId?: string;
  signerRole: string;
  signatureMeaning: string;
  signedAt: Date;
}) {
  return createHash("sha256")
    .update(
      [
        input.formSubmissionId,
        input.signerUserId ?? "",
        input.signerRole,
        input.signatureMeaning,
        input.signedAt.toISOString(),
      ].join(":"),
    )
    .digest("hex");
}
