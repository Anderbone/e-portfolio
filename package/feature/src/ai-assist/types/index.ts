export const aiAssistFeatureName = "ai-assist" as const;

export type AiPurpose =
  | "redaction"
  | "mapping"
  | "evidence_quality"
  | "portfolio_gap_summary"
  | "supervisor_summary"
  | "arcp_summary"
  | "pdp_suggestion"
  | "certificate_extraction"
  | "form_prefill"
  | "curriculum_crosswalk"
  | "admin_reporting"
  | "case_log_deidentification";

export type AiSuggestion = {
  id: string;
  portfolioId: string;
  resourceType:
    | "portfolio"
    | "activity"
    | "form_submission"
    | "pdp_item"
    | "curriculum_crosswalk"
    | "report_query"
    | "arcp_event";
  resourceId: string;
  suggestionType: AiPurpose;
  suggestion: Record<string, unknown>;
  confidence: number;
  status: "pending" | "accepted" | "edited" | "rejected" | "expired";
  label: "AI generated";
  reviewedByUserId?: string;
  reviewedAt?: string;
};

export type AiAuditEvent = {
  actorUserId: string;
  actorRoleKey?: string;
  action: "ai_run" | "ai_accept" | "ai_reject";
  resourceType: string;
  resourceId: string;
  portfolioId?: string;
  organisationId?: string;
  requestId?: string;
  ipAddress?: string;
  userAgent?: string;
  beforeJsonb?: Record<string, unknown>;
  afterJsonb?: Record<string, unknown>;
  occurredAt?: string;
};

export type AiAuditReadEvent = {
  id: string;
  actorUserId: string;
  resourceType: string;
  resourceId: string;
  portfolioId?: string;
  reason?: string;
  ipAddress?: string;
  occurredAt?: string;
};

export type AiPolicyGovernanceView = {
  policy: {
    id: string;
    policyKey: string;
    allowedPurposes: AiPurpose[];
    prohibitedData: string[];
    requireHumanReview: boolean;
    allowExternalModel: boolean;
    dataRetentionDays: number;
    status: string;
  };
  modelProfile: {
    id: string;
    provider: string;
    modelName: string;
    modelVersion?: string;
    dataRegion?: string;
    allowedForPhi: boolean;
    allowedForStudentData: boolean;
    maxTokens?: number;
    status: string;
  };
  promptTemplate: {
    id: string;
    key: string;
    purpose: string;
    versionLabel: string;
    status: string;
  };
};

export type AiJobView = {
  id: string;
  requestedByUserId: string;
  purpose: AiPurpose;
  inputResourceType: string;
  inputResourceId: string;
  status: string;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
};
