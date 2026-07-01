import { createHash, randomUUID } from "node:crypto";
import {
  arcpFeatureName,
  type ArcpAccessWindow,
  type ArcpAcknowledgement,
  type ArcpActionItem,
  type ArcpAppeal,
  type ArcpEvent,
  type ArcpEvidencePackage,
  type ArcpOutcome,
  type ArcpPanel,
  type ArcpPanelMember,
  type ArcpPreparationCheck,
  type ArcpReleaseEvent,
  type ArcpReviewerAssignment,
  type ArcpReviewerNote,
  type ArcpSignoff,
} from "../types/index.js";
import type {
  Activity,
  PdpReviewSummary,
  Portfolio,
} from "../../evidence/types/index.js";

export function createArcpService() {
  return {
    feature: arcpFeatureName,
    scheduleArcp,
    createReviewerAccessWindow,
    revokeReviewerAccessWindow,
    canUseAccessWindow,
    createPreparationChecks,
    freezeEvidencePackage,
    recordOutcome,
    signOutcome,
    releaseOutcome,
    createArcpSignoff,
    createArcpReleaseEvent,
    acknowledgeOutcome,
    createReviewerAssignment,
    createReviewerNote,
    createAppeal,
    resolveAppeal,
    createActionItem,
    createProfileUpdatePrompts,
    completeActionItem,
    appealOutcome,
    createArcpPanel,
    createArcpPanelMember,
  };
}

export function scheduleArcp(input: {
  portfolio: Portfolio;
  organisationId?: string;
  reviewPeriodId?: string;
  arcpType?: ArcpEvent["arcpType"];
  reviewDate: Date;
  reviewPeriodStart: Date;
  reviewPeriodEnd: Date;
  scheduledByUserId?: string;
  scheduledAt?: Date;
}): ArcpEvent {
  return {
    id: randomUUID(),
    tenantId: input.portfolio.tenantId,
    portfolio: input.portfolio,
    programmeId: input.portfolio.programmeId,
    organisationId: input.organisationId,
    reviewPeriodId: input.reviewPeriodId,
    arcpType: input.arcpType ?? "annual",
    reviewDate: input.reviewDate,
    reviewPeriodStart: input.reviewPeriodStart,
    reviewPeriodEnd: input.reviewPeriodEnd,
    status: "scheduled",
    scheduledByUserId: input.scheduledByUserId?.trim() || "admin_1",
    scheduledAt: input.scheduledAt ?? new Date(),
  };
}

export function createArcpPanel(input: {
  tenantId: string;
  organisationId?: string;
  programmeId?: string;
  panelDate: Date;
  name: string;
  chairUserId?: string;
  status?: ArcpPanel["status"];
}): ArcpPanel {
  const name = input.name.trim();
  if (!name) {
    throw new Error("ARCP panel name is required.");
  }

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    organisationId: input.organisationId,
    programmeId: input.programmeId,
    panelDate: input.panelDate,
    name,
    chairUserId: input.chairUserId?.trim() || undefined,
    status: input.status ?? "planned",
  };
}

export function createArcpPanelMember(input: {
  arcpPanelId: string;
  userId: string;
  panelRole: ArcpPanelMember["panelRole"];
  attendanceStatus?: ArcpPanelMember["attendanceStatus"];
  canSign?: boolean;
  assignedAt?: Date;
}): ArcpPanelMember {
  const arcpPanelId = input.arcpPanelId.trim();
  const userId = input.userId.trim();
  if (!arcpPanelId) {
    throw new Error("ARCP panel member panel id is required.");
  }
  if (!userId) {
    throw new Error("ARCP panel member user id is required.");
  }

  return {
    id: randomUUID(),
    arcpPanelId,
    userId,
    panelRole: input.panelRole,
    attendanceStatus: input.attendanceStatus ?? "expected",
    canSign: input.canSign ?? input.panelRole === "chair",
    assignedAt: input.assignedAt ?? new Date(),
  };
}

export function createReviewerAccessWindow(input: {
  event: ArcpEvent;
  reviewerUserId: string;
  startsAt: Date;
  endsAt: Date;
  permissions?: Record<string, unknown>;
  grantedByUserId?: string;
}): ArcpAccessWindow {
  return {
    id: randomUUID(),
    arcpEventId: input.event.id,
    userId: input.reviewerUserId,
    portfolioId: input.event.portfolio.id,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    permissions: input.permissions ?? {
      portfolioRead: true,
      evidenceRead: true,
      outcomeWrite: true,
      exportPack: false,
    },
    grantedByUserId: input.grantedByUserId ?? "admin_1",
    status: "active",
  };
}

export function canUseAccessWindow(window: ArcpAccessWindow, at: Date) {
  return (
    window.status === "active" &&
    window.revokedAt == null &&
    window.startsAt <= at &&
    at < window.endsAt
  );
}

export function revokeReviewerAccessWindow(
  window: ArcpAccessWindow,
): ArcpAccessWindow {
  if (window.status !== "active") {
    throw new Error("Only active ARCP access windows can be revoked.");
  }

  return { ...window, status: "revoked", revokedAt: new Date() };
}

export function createPreparationChecks(input: {
  event: ArcpEvent;
  submittedActivityCount: number;
  msfReportCount: number;
}): ArcpPreparationCheck[] {
  const generatedAt = new Date().toISOString();
  return [
    {
      id: randomUUID(),
      arcpEventId: input.event.id,
      checkKey: "profile_updated",
      checkStatus: "pass",
      message: "Profile reviewed for ARCP preparation.",
      generatedAt,
    },
    {
      id: randomUUID(),
      arcpEventId: input.event.id,
      checkKey: "folders_valid",
      checkStatus: "pass",
      message: "Review period folders are available.",
      generatedAt,
    },
    {
      id: randomUUID(),
      arcpEventId: input.event.id,
      checkKey: "required_forms_present",
      checkStatus: input.submittedActivityCount > 0 ? "pass" : "fail",
      message:
        input.submittedActivityCount > 0
          ? "Submitted evidence is present."
          : "No submitted evidence is available for ARCP.",
      generatedAt,
    },
    {
      id: randomUUID(),
      arcpEventId: input.event.id,
      checkKey: "msf_complete",
      checkStatus: input.msfReportCount > 0 ? "pass" : "warning",
      message:
        input.msfReportCount > 0
          ? "Released MSF evidence is available."
          : "MSF report is not yet released.",
      generatedAt,
    },
  ];
}

export function freezeEvidencePackage(input: {
  event: ArcpEvent;
  activities: readonly Activity[];
  generatedByUserId?: string;
  includedFolderIds?: string[];
  includedReviewIds?: string[];
  includedRequirementSnapshotId?: string;
  pdpSummary?: PdpReviewSummary;
}): ArcpEvidencePackage {
  return {
    id: randomUUID(),
    arcpEventId: input.event.id,
    generatedAt: new Date().toISOString(),
    generatedByUserId: input.generatedByUserId ?? "reviewer_1",
    includedFolderIds: input.includedFolderIds ?? [],
    includedReviewIds: input.includedReviewIds ?? [],
    includedActivityIds: input.activities
      .filter((activity) => activity.submissionStatus !== "draft")
      .map((activity) => activity.id),
    includedRequirementSnapshotId: input.includedRequirementSnapshotId,
    packageStatus: "frozen",
    pdpSummary: input.pdpSummary,
  };
}

export function recordOutcome(input: {
  event: ArcpEvent;
  outcomeCode: string;
  outcomeLabel: string;
  recommendations?: string;
  conditions?: string;
  nextReviewDate?: Date;
  extensionRequired?: boolean;
  additionalTrainingTime?: string;
}): { event: ArcpEvent; outcome: ArcpOutcome } {
  return {
    event: { ...input.event, status: "submitted" },
    outcome: {
      id: randomUUID(),
      arcpEventId: input.event.id,
      outcomeCode: input.outcomeCode,
      outcomeLabel: input.outcomeLabel,
      recommendations: input.recommendations?.trim() || undefined,
      conditions: input.conditions?.trim() || undefined,
      nextReviewDate: input.nextReviewDate,
      extensionRequired: input.extensionRequired ?? false,
      additionalTrainingTime: input.additionalTrainingTime?.trim() || undefined,
      status: "submitted",
    },
  };
}

export function signOutcome(
  event: ArcpEvent,
  outcome: ArcpOutcome,
): { event: ArcpEvent; outcome: ArcpOutcome; signatureHash: string } {
  if (outcome.status !== "submitted") {
    throw new Error("Only submitted outcomes can be signed.");
  }

  return {
    event: { ...event, status: "signed" },
    outcome: { ...outcome, status: "signed" },
    signatureHash: hashSignature(`${event.id}:${outcome.outcomeCode}`),
  };
}

export function createArcpSignoff(input: {
  event: ArcpEvent;
  formSubmissionId: string;
  signatureHash: string;
  signerUserId?: string;
  signerRole?: string;
  signedAt?: string;
}): ArcpSignoff {
  return {
    id: randomUUID(),
    arcpEventId: input.event.id,
    formSubmissionId: input.formSubmissionId,
    signerUserId: input.signerUserId?.trim() || "reviewer_1",
    signerRole: input.signerRole?.trim() || "arcp_reviewer",
    signedAt: input.signedAt ?? new Date().toISOString(),
    signatureHash: input.signatureHash,
  };
}

export function releaseOutcome(
  event: ArcpEvent,
  outcome: ArcpOutcome,
): { event: ArcpEvent; outcome: ArcpOutcome } {
  if (event.status !== "signed" || outcome.status !== "signed") {
    throw new Error("ARCP outcome must be signed before release.");
  }

  return {
    event: { ...event, status: "released" },
    outcome: { ...outcome, status: "released" },
  };
}

export function createArcpReleaseEvent(input: {
  event: ArcpEvent;
  releasedByUserId?: string;
  releasedAt?: string;
  releaseNote?: string;
  status?: ArcpReleaseEvent["status"];
}): ArcpReleaseEvent {
  return {
    id: randomUUID(),
    arcpEventId: input.event.id,
    releasedByUserId: input.releasedByUserId?.trim() || "reviewer_1",
    releasedAt: input.releasedAt ?? new Date().toISOString(),
    releaseNote: input.releaseNote?.trim() || undefined,
    status: input.status ?? "released",
  };
}

export function acknowledgeOutcome(input: {
  event: ArcpEvent;
  traineeUserId: string;
  acknowledgementText?: string;
  appealIntent?: boolean;
  acknowledgedAt?: string;
}): { event: ArcpEvent; acknowledgement: ArcpAcknowledgement } {
  if (input.event.status !== "released") {
    throw new Error("Only released ARCP outcomes can be acknowledged.");
  }

  const acknowledgedAt = input.acknowledgedAt ?? new Date().toISOString();
  const acknowledgementText = input.acknowledgementText?.trim() || undefined;
  const activity: Activity = {
    id: randomUUID(),
    tenantId: input.event.portfolio.tenantId,
    portfolioId: input.event.portfolio.id,
    creatorUserId: input.traineeUserId,
    ownerUserId: input.event.portfolio.ownerUserId,
    activityType: "arcp_outcome",
    title: "Acknowledged ARCP outcome",
    summary: acknowledgementText,
    body: { arcpEventId: input.event.id, acknowledgedAt },
    visibility: "reviewer_visible",
    submissionStatus: "locked",
    redactionStatus: "not_checked",
    tagIds: [],
    fileIds: [],
    curriculumNodeIds: [],
  };

  return {
    event: { ...input.event, status: "acknowledged" },
    acknowledgement: {
      id: randomUUID(),
      arcpEventId: input.event.id,
      traineeUserId: input.traineeUserId,
      acknowledgedAt,
      acknowledgementText,
      understandsNotAccepts: true,
      appealIntent: input.appealIntent ?? false,
      signatureHash: hashSignature(
        `${input.event.id}:${input.traineeUserId}:${acknowledgedAt}`,
      ),
      activity,
    },
  };
}

export function createReviewerNote(input: {
  arcpEventId: string;
  reviewerUserId: string;
  noteText: string;
  visibility?: ArcpReviewerNote["visibility"];
}): ArcpReviewerNote {
  const noteText = input.noteText.trim();
  if (!noteText) {
    throw new Error("Reviewer note text is required.");
  }

  return {
    id: randomUUID(),
    arcpEventId: input.arcpEventId,
    reviewerUserId: input.reviewerUserId,
    noteText,
    visibility: input.visibility ?? "panel",
    createdAt: new Date().toISOString(),
  };
}

export function createReviewerAssignment(input: {
  arcpEventId: string;
  reviewerUserId: string;
  assignedByUserId: string;
  arcpPanelId?: string;
}): ArcpReviewerAssignment {
  const reviewerUserId = input.reviewerUserId.trim();
  if (!reviewerUserId) {
    throw new Error("Reviewer user id is required.");
  }

  return {
    id: randomUUID(),
    arcpEventId: input.arcpEventId,
    arcpPanelId: input.arcpPanelId,
    reviewerUserId,
    assignedByUserId: input.assignedByUserId,
    assignedAt: new Date().toISOString(),
    status: "active",
  };
}

export function appealOutcome(event: ArcpEvent): ArcpEvent {
  if (event.status !== "released" && event.status !== "acknowledged") {
    throw new Error("Only released or acknowledged outcomes can be appealed.");
  }

  return { ...event, status: "appealed" };
}

export function createAppeal(input: {
  event: ArcpEvent;
  raisedByUserId: string;
  appealReason: string;
}): ArcpAppeal {
  const appealReason = input.appealReason.trim();
  if (!appealReason) {
    throw new Error("Appeal reason is required.");
  }

  return {
    id: randomUUID(),
    arcpEventId: input.event.id,
    portfolioId: input.event.portfolio.id,
    raisedByUserId: input.raisedByUserId,
    raisedAt: new Date().toISOString(),
    appealReason,
    status: "submitted",
  };
}

export function resolveAppeal(input: {
  appeal: ArcpAppeal;
  status: "upheld" | "rejected";
  outcomeNotes: string;
}): ArcpAppeal {
  if (
    input.appeal.status !== "submitted" &&
    input.appeal.status !== "under_review"
  ) {
    throw new Error("Only active ARCP appeals can be resolved.");
  }
  const outcomeNotes = input.outcomeNotes.trim();
  if (!outcomeNotes) {
    throw new Error("Appeal outcome notes are required.");
  }

  return {
    ...input.appeal,
    status: input.status,
    outcomeNotes,
    resolvedAt: new Date().toISOString(),
  };
}

export function createActionItem(input: {
  arcpEventId: string;
  assignedToUserId: string;
  title: string;
  description?: string;
  dueDate?: string;
  linkedPdpItemId?: string;
}): ArcpActionItem {
  const title = input.title.trim();
  if (!title) {
    throw new Error("ARCP action item title is required.");
  }

  return {
    id: randomUUID(),
    arcpEventId: input.arcpEventId,
    assignedToUserId: input.assignedToUserId,
    title,
    description: input.description?.trim() || undefined,
    dueDate: input.dueDate,
    status: "open",
    linkedPdpItemId: input.linkedPdpItemId,
  };
}

const profilePromptTitles = new Set([
  "Update profile before ARCP",
  "Confirm review folders before ARCP",
]);

export function isProfileUpdatePrompt(actionItem: ArcpActionItem) {
  return profilePromptTitles.has(actionItem.title);
}

export function createProfileUpdatePrompts(input: {
  arcpEventId: string;
  assignedToUserId: string;
  dueDate?: string;
}): ArcpActionItem[] {
  const dueDate = input.dueDate ?? "2026-09-24";

  return [
    createActionItem({
      arcpEventId: input.arcpEventId,
      assignedToUserId: input.assignedToUserId,
      title: "Update profile before ARCP",
      description: "Confirm personal and training profile details are current.",
      dueDate,
    }),
    createActionItem({
      arcpEventId: input.arcpEventId,
      assignedToUserId: input.assignedToUserId,
      title: "Confirm review folders before ARCP",
      description: "Check review-period folders cover the ARCP period.",
      dueDate,
    }),
  ];
}

export function completeActionItem(actionItem: ArcpActionItem): ArcpActionItem {
  if (actionItem.status !== "open") {
    throw new Error("Only open ARCP action items can be completed.");
  }

  return { ...actionItem, status: "complete" };
}

function hashSignature(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
