import type { Activity } from "../../evidence/types/index.js";

export const msfFeatureName = "msf" as const;

export type MsfCycle = {
  id: string;
  portfolioId: string;
  traineeUserId: string;
  placementId?: string;
  reviewPeriodId?: string;
  msfType: "mini_pat" | "360_feedback" | "leadership_msf" | "patient_feedback";
  formTemplateVersionId?: string;
  openedByUserId: string;
  openedAt: Date;
  targetResponseCount: number;
  minimumResponseCount: number;
  status: "draft" | "collecting" | "closed" | "report_generated" | "released" | "cancelled";
  closedAt?: Date;
  releasedAt?: Date;
  releasedByUserId?: string;
};

export type MsfRaterNomination = {
  id: string;
  msfCycleId: string;
  nominatedByUserId: string;
  raterUserId?: string;
  raterEmail?: string;
  raterName?: string;
  raterRoleLabel?: string;
  raterPhone?: string;
  raterGroup: string;
  tokenHash: string;
  invitedAt?: Date;
  respondedAt?: Date;
  expiresAt?: string;
  status: "nominated" | "invited" | "opened" | "responded" | "bounced" | "cancelled";
};

export type MsfResponse = {
  id: string;
  msfCycleId: string;
  raterNominationId: string;
  formSubmissionId: string;
  isSelfAssessment: boolean;
  anonymityGroupKey: string;
  submittedAt: Date;
  includedInReport: boolean;
};

export type MsfReport = {
  id: string;
  msfCycleId: string;
  msfType: MsfCycle["msfType"];
  generatedAt: Date;
  responseCount: number;
  report: Record<string, unknown>;
  releaseStatus: "withheld" | "supervisor_only" | "released_to_trainee";
  narrativeSummary: string;
  releasedByUserId?: string;
  releasedAt?: Date;
  activity?: Activity;
};

export type MsfReleaseEvent = {
  id: string;
  msfReportId: string;
  eventType: "generated" | "withheld" | "released" | "retracted";
  actorUserId?: string;
  eventAt: Date;
  reason?: string;
  metadata: Record<string, unknown>;
};
