import { createHash, randomUUID } from "node:crypto";
import type { Portfolio } from "../../evidence/types/index.js";
import {
  msfFeatureName,
  type MsfCycle,
  type MsfRaterNomination,
  type MsfReleaseEvent,
  type MsfReport,
  type MsfResponse,
} from "../types/index.js";

export function createMsfService() {
  return {
    feature: msfFeatureName,
    createMsfCycle,
    inviteRater,
    submitMsfResponse,
    hashMsfToken,
    listVisibleRaterNominations,
    generateMsfReport,
    releaseMsfReport,
    createMsfReleaseEvent
  };
}

export function createMsfCycle(input: {
  portfolio: Portfolio;
  placementId?: string;
  reviewPeriodId?: string;
  msfType: MsfCycle["msfType"];
  formTemplateVersionId?: string;
  openedByUserId?: string;
  openedAt?: Date;
  targetResponseCount?: number;
  minimumResponseCount: number;
}): MsfCycle {
  const minimumResponseCount = Math.max(1, input.minimumResponseCount);
  const targetResponseCount = Math.max(input.targetResponseCount ?? minimumResponseCount, minimumResponseCount);
  const openedByUserId = input.openedByUserId?.trim() || input.portfolio.ownerUserId;

  return {
    id: randomUUID(),
    portfolioId: input.portfolio.id,
    traineeUserId: input.portfolio.ownerUserId,
    placementId: input.placementId,
    reviewPeriodId: input.reviewPeriodId,
    msfType: input.msfType,
    formTemplateVersionId: input.formTemplateVersionId,
    openedByUserId,
    openedAt: input.openedAt ?? new Date(),
    targetResponseCount,
    minimumResponseCount,
    status: "collecting"
  };
}

export function inviteRater(input: {
  cycle: MsfCycle;
  nominatedByUserId?: string;
  raterUserId?: string;
  raterEmail: string;
  raterName?: string;
  raterRoleLabel?: string;
  raterPhone?: string;
  raterGroup: string;
  token: string;
  invitedAt?: Date;
  expiresAt?: string;
}): MsfRaterNomination {
  return {
    id: randomUUID(),
    msfCycleId: input.cycle.id,
    nominatedByUserId: input.nominatedByUserId?.trim() || input.cycle.openedByUserId,
    raterUserId: input.raterUserId?.trim() || undefined,
    raterEmail: input.raterEmail,
    raterName: input.raterName,
    raterRoleLabel: input.raterRoleLabel?.trim() || undefined,
    raterPhone: input.raterPhone,
    raterGroup: input.raterGroup,
    tokenHash: hashMsfToken(input.token),
    invitedAt: input.invitedAt ?? new Date(),
    expiresAt: input.expiresAt,
    status: "invited"
  };
}

export function submitMsfResponse(input: {
  cycle: MsfCycle;
  nomination: MsfRaterNomination;
  token: string;
  formSubmissionId: string;
  isSelfAssessment?: boolean;
  submittedAt?: Date;
}): MsfResponse {
  if (input.nomination.tokenHash !== hashMsfToken(input.token)) {
    throw new Error("MSF token is invalid.");
  }

  if (input.nomination.status === "responded") {
    throw new Error("MSF response has already been submitted.");
  }

  return {
    id: randomUUID(),
    msfCycleId: input.cycle.id,
    raterNominationId: input.nomination.id,
    formSubmissionId: input.formSubmissionId,
    isSelfAssessment: input.isSelfAssessment ?? false,
    anonymityGroupKey: input.nomination.raterGroup,
    submittedAt: input.submittedAt ?? new Date(),
    includedInReport: true
  };
}

export function listVisibleRaterNominations(currentRaterId: string, nominations: readonly MsfRaterNomination[]) {
  return nominations.filter((nomination) => nomination.id === currentRaterId);
}

export function generateMsfReport(input: {
  cycle: MsfCycle;
  responses: readonly MsfResponse[];
  authorisedEarlyClosure?: boolean;
  generatedAt?: Date;
}): MsfReport {
  const includedResponses = input.responses.filter((response) => response.includedInReport);

  if (
    includedResponses.length < input.cycle.minimumResponseCount &&
    input.authorisedEarlyClosure !== true
  ) {
    throw new Error("Minimum MSF response count has not been met.");
  }

  return {
    id: randomUUID(),
    msfCycleId: input.cycle.id,
    msfType: input.cycle.msfType,
    generatedAt: input.generatedAt ?? new Date(),
    responseCount: includedResponses.length,
    report: {
      msfType: input.cycle.msfType,
      minimumResponseCount: input.cycle.minimumResponseCount,
      targetResponseCount: input.cycle.targetResponseCount,
      responseCount: includedResponses.length,
      anonymityGroups: Array.from(
        new Set(includedResponses.map((response) => response.anonymityGroupKey)),
      ),
    },
    releaseStatus: "withheld",
    narrativeSummary: `${includedResponses.length} anonymous responses included.`
  };
}

export function releaseMsfReport(input: {
  portfolio: Portfolio;
  report: MsfReport;
  releasedByUserId?: string;
  releasedAt?: Date;
}): MsfReport {
  const releasedAt = input.releasedAt ?? new Date();
  const releasedByUserId = input.releasedByUserId?.trim() || input.portfolio.ownerUserId;

  return {
    ...input.report,
    releaseStatus: "released_to_trainee",
    releasedByUserId,
    releasedAt,
    activity: {
      id: randomUUID(),
      tenantId: input.portfolio.tenantId,
      portfolioId: input.portfolio.id,
      creatorUserId: input.portfolio.ownerUserId,
      ownerUserId: input.portfolio.ownerUserId,
      activityType: "msf_report",
      title: input.report.msfType === "patient_feedback"
        ? "Released patient feedback report"
        : "Released MSF report",
      summary: input.report.narrativeSummary,
      body: {
        msfReportId: input.report.id,
        generatedAt: input.report.generatedAt.toISOString(),
        releasedAt: releasedAt.toISOString(),
        releasedByUserId,
        report: input.report.report,
      },
      visibility: "supervisor_visible",
      submissionStatus: "locked",
      redactionStatus: "not_checked",
      tagIds: [],
      fileIds: [],
      curriculumNodeIds: []
    }
  };
}

export function createMsfReleaseEvent(input: {
  report: MsfReport;
  eventType: MsfReleaseEvent["eventType"];
  actorUserId?: string;
  eventAt?: Date;
  reason?: string;
  metadata?: Record<string, unknown>;
}): MsfReleaseEvent {
  const msfReportId = input.report.id.trim();
  if (!msfReportId) {
    throw new Error("MSF release event report id is required.");
  }

  const reason = input.reason?.trim();
  return {
    id: randomUUID(),
    msfReportId,
    eventType: input.eventType,
    actorUserId: input.actorUserId?.trim() || undefined,
    eventAt: input.eventAt ?? new Date(),
    reason: reason || undefined,
    metadata: input.metadata ?? {},
  };
}

export function hashMsfToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
