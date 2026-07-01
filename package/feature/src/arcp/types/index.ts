import type {
  Activity,
  PdpReviewSummary,
  Portfolio,
} from "../../evidence/types/index.js";

export const arcpFeatureName = "arcp" as const;

export type ArcpStatus =
  | "scheduled"
  | "preparing"
  | "in_review"
  | "outcome_draft"
  | "submitted"
  | "signed"
  | "released"
  | "acknowledged"
  | "appealed"
  | "closed";

export type ArcpType = "annual" | "interim" | "final" | "triggered" | "appeal" | "extension";

export type ArcpEvent = {
  id: string;
  tenantId: string;
  portfolio: Portfolio;
  programmeId?: string;
  organisationId?: string;
  reviewPeriodId?: string;
  arcpType: ArcpType;
  reviewDate: Date;
  reviewPeriodStart: Date;
  reviewPeriodEnd: Date;
  status: ArcpStatus;
  scheduledByUserId: string;
  scheduledAt: Date;
};

export type ArcpPanel = {
  id: string;
  tenantId: string;
  organisationId?: string;
  programmeId?: string;
  panelDate: Date;
  name: string;
  chairUserId?: string;
  status: "planned" | "active" | "completed" | "cancelled";
};

export type ArcpPanelMember = {
  id: string;
  arcpPanelId: string;
  userId: string;
  panelRole: "reviewer" | "chair" | "head_of_school" | "lay_rep" | "admin" | "external";
  attendanceStatus: "expected" | "attended" | "apology" | "absent";
  canSign: boolean;
  assignedAt: Date;
};

export type ArcpAccessWindow = {
  id: string;
  arcpEventId: string;
  userId: string;
  portfolioId: string;
  startsAt: Date;
  endsAt: Date;
  permissions: Record<string, unknown>;
  grantedByUserId: string;
  status: "active" | "revoked";
  revokedAt?: Date;
};

export type ArcpReviewerAssignment = {
  id: string;
  arcpEventId: string;
  arcpPanelId?: string;
  reviewerUserId: string;
  assignedByUserId: string;
  assignedAt: string;
  status: "active" | "revoked";
};

export type ArcpEvidencePackage = {
  id: string;
  arcpEventId: string;
  generatedAt: string;
  generatedByUserId: string;
  includedFolderIds: string[];
  includedReviewIds: string[];
  includedActivityIds: string[];
  includedRequirementSnapshotId?: string;
  packageStatus: "draft" | "frozen" | "regenerated" | "archived";
  pdpSummary?: PdpReviewSummary;
};

export type ArcpEvidencePackageSummary = ArcpEvidencePackage & {
  reviewDate: Date;
  includedActivities: {
    id: string;
    title: string;
    activityType: string;
    submissionStatus: string;
  }[];
};

export type ArcpPreparationCheck = {
  id: string;
  arcpEventId: string;
  checkKey:
    | "profile_updated"
    | "folders_valid"
    | "required_forms_present"
    | "msf_complete";
  checkStatus: "pass" | "warning" | "fail" | "ignored";
  message?: string;
  generatedAt: string;
  resolvedAt?: string;
};

export type ArcpReviewerNote = {
  id: string;
  arcpEventId: string;
  reviewerUserId: string;
  noteText: string;
  visibility: "private_to_reviewer" | "panel" | "admin";
  createdAt: string;
};

export type ArcpAppeal = {
  id: string;
  arcpEventId: string;
  portfolioId: string;
  raisedByUserId: string;
  raisedAt: string;
  appealReason: string;
  status: "submitted" | "under_review" | "upheld" | "rejected" | "withdrawn";
  outcomeNotes?: string;
  resolvedAt?: string;
};

export type ArcpActionItem = {
  id: string;
  arcpEventId: string;
  assignedToUserId: string;
  title: string;
  description?: string;
  dueDate?: string;
  status: "open" | "complete";
  linkedPdpItemId?: string;
};

export type ArcpOutcomeFormSummary = {
  arcpEventId: string;
  reviewDate: Date;
  formSubmissionId?: string;
  formStatus: "draft" | "submitted" | "signed" | "voided";
  validationStatus: string;
  outcomeId: string;
  outcomeCode: string;
  outcomeLabel: string;
  recommendations?: string;
  conditions?: string;
  nextReviewDate?: Date;
  extensionRequired: boolean;
  additionalTrainingTime?: string;
  outcomeStatus: ArcpOutcome["status"];
  signed: boolean;
  signoff?: ArcpSignoff;
  released: boolean;
  releaseEvent?: ArcpReleaseEvent;
};

export type ArcpOutcome = {
  id: string;
  arcpEventId: string;
  outcomeCode: string;
  outcomeLabel: string;
  recommendations?: string;
  conditions?: string;
  nextReviewDate?: Date;
  extensionRequired: boolean;
  additionalTrainingTime?: string;
  status: "draft" | "submitted" | "signed" | "released";
};

export type ArcpSignoff = {
  id: string;
  arcpEventId: string;
  formSubmissionId: string;
  signerUserId: string;
  signerRole: string;
  signedAt: string;
  signatureHash: string;
  revokedAt?: string;
  revokeReason?: string;
};

export type ArcpReleaseEvent = {
  id: string;
  arcpEventId: string;
  releasedByUserId: string;
  releasedAt: string;
  releaseNote?: string;
  status: "released" | "revoked" | "voided";
};

export type ArcpAcknowledgement = {
  id: string;
  arcpEventId: string;
  traineeUserId: string;
  acknowledgedAt: string;
  acknowledgementText?: string;
  understandsNotAccepts: boolean;
  appealIntent: boolean;
  signatureHash: string;
  activity: Activity;
};
