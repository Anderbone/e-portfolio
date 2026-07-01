import type { Activity } from "../../evidence/types/index.js";

export const assessmentFeatureName = "assessment" as const;

export type FormTemplate = {
  id: string;
  tenantId: string;
  name: string;
  formType:
    | "wpba"
    | "msf"
    | "review"
    | "arcp"
    | "patient_feedback"
    | "survey"
    | "certificate"
    | "supervisor_report"
    | "msf_response"
    | "arcp_outcome";
  description?: string;
  ownerOrganisationId?: string;
  status: "draft" | "active" | "pending" | "archived" | "retired";
};

export type FormTemplateVersion = {
  id: string;
  formTemplateId: string;
  versionLabel: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  schema: Record<string, unknown>;
  printSchema: Record<string, unknown>;
  publicationStatus: "draft" | "published" | "retired";
  publishedAt?: string;
  publishedByUserId?: string;
};

export type FormSection = {
  id: string;
  formTemplateVersionId: string;
  parentSectionId?: string;
  key: string;
  title: string;
  description?: string;
  sortOrder: number;
  visibilityRule: Record<string, unknown>;
};

export type FormField = {
  id: string;
  formTemplateVersionId: string;
  sectionId: string;
  key: string;
  label: string;
  helpText?: string;
  fieldType:
    | "text"
    | "rich_text"
    | "select"
    | "multi_select"
    | "date"
    | "rating"
    | "file"
    | "signature"
    | "curriculum_picker";
  required: boolean;
  readOnlyRoleKeys: string[];
  editableRoleKeys: string[];
  validation: Record<string, unknown>;
  defaultValue?: Record<string, unknown>;
  sortOrder: number;
};

export type FormFieldOption = {
  id: string;
  formFieldId: string;
  value: string;
  label: string;
  score?: number;
  sortOrder: number;
  active: boolean;
};

export type FormCalculationRule = {
  id: string;
  formTemplateVersionId: string;
  ruleKey: string;
  ruleType: "score" | "required_if" | "show_if" | "warning" | "outcome_code";
  expression: Record<string, unknown>;
  errorMessage?: string;
  status: "draft" | "active" | "pending" | "archived" | "retired";
};

export type AssessmentType = {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  description?: string;
  assessmentCategory:
    | "clinical"
    | "non_clinical"
    | "supervisor_report"
    | "observed"
    | "discussion"
    | "wpba";
  formTemplateId: string;
  requiresCaseLog: boolean;
  allowsExternalAssessor: boolean;
  allowsTraineeInitiated: boolean;
  allowsAssessorInitiated: boolean;
  maxCurriculumMappings?: number;
  status: "draft" | "active" | "pending" | "archived" | "retired";
};

export type AssessmentTypeVersion = {
  id: string;
  assessmentTypeId: string;
  formTemplateVersionId: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  rule: Record<string, unknown>;
  status: "draft" | "active" | "pending" | "archived" | "retired";
};

export type AssessmentRequest = {
  id: string;
  tenantId: string;
  portfolioId: string;
  traineeUserId: string;
  assessmentTypeId: string;
  placementId?: string;
  caseLogActivityId?: string;
  requestedByUserId: string;
  assessorUserId?: string;
  assessorEmail?: string;
  assessorName?: string;
  assessorRoleLabel?: string;
  requestMessage?: string;
  dueAt?: Date;
  tokenHash: string;
  expiresAt: Date;
  status: "draft" | "sent" | "opened" | "in_progress" | "submitted" | "expired" | "cancelled";
  submittedFormSubmissionId?: string;
};

export type AssessmentRequestEvent = {
  id: string;
  assessmentRequestId: string;
  eventType:
    | "created"
    | "sent"
    | "opened"
    | "reminder_sent"
    | "reassigned"
    | "submitted"
    | "cancelled"
    | "expired";
  actorUserId?: string;
  eventAt: Date;
  metadata: Record<string, unknown>;
};

export type AssessmentReminder = {
  id: string;
  assessmentRequestId: string;
  reminderType: "automatic" | "manual";
  scheduledAt: Date;
  sentAt?: Date;
  sentByUserId?: string;
  status: "pending" | "sent" | "cancelled" | "failed";
  metadata: Record<string, unknown>;
};

export type AssessmentCaseLink = {
  id: string;
  assessmentRequestId: string;
  caseLogActivityId: string;
  linkedByUserId?: string;
  status: "active" | "pending" | "archived" | "retired";
  metadata: Record<string, unknown>;
};

export type FormAnswer = {
  id?: string;
  fieldKey: string;
  value: Record<string, unknown>;
  valueTextSearch?: string;
  answeredByUserId?: string;
  answeredAt?: Date;
  metadata?: Record<string, unknown>;
};

export type FormSubmission = {
  id: string;
  tenantId: string;
  formTemplateVersionId: string;
  portfolioId: string;
  subjectUserId: string;
  completedByUserId?: string;
  assessmentRequestId: string;
  activityId?: string;
  status: "draft" | "submitted" | "locked" | "signed" | "released" | "voided";
  answers: FormAnswer[];
  submittedAt?: Date;
  lockedAt?: Date;
  lockedByUserId?: string;
  voidedAt?: Date;
  voidReason?: string;
  metadata?: Record<string, unknown>;
  activity?: Activity;
};

export type FormSubmissionRevision = {
  id: string;
  formSubmissionId: string;
  revisionNumber: number;
  changedByUserId: string;
  changeType: "draft_edit" | "submit" | "correction" | "admin_unlock" | "void";
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  reason?: string;
  createdAt: Date;
  metadata: Record<string, unknown>;
};

export type FormSignature = {
  id: string;
  formSubmissionId: string;
  signerUserId?: string;
  signerRole: string;
  signatureMeaning:
    | "author"
    | "supervisor_approval"
    | "panel_signoff"
    | "trainee_acknowledgement";
  signedAt: Date;
  ipAddress?: string;
  signatureHash: string;
  revokedAt?: Date;
  revokeReason?: string;
  metadata: Record<string, unknown>;
};

export type FormCurriculumMapping = {
  id: string;
  formSubmissionId: string;
  curriculumNodeId: string;
  mappedByUserId?: string;
  status: "suggested" | "accepted" | "rejected" | "verified" | "retired";
  metadata: Record<string, unknown>;
};
