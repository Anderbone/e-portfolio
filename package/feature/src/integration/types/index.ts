import type { Activity, Portfolio } from "../../evidence/types/index.js";

export const integrationFeatureName = "integration" as const;

export type McpTool = {
  id: string;
  name: string;
  riskLevel: "low" | "medium" | "high" | "restricted";
  requiresHumanApproval: boolean;
  permissionKey: string;
};

export type McpInvocation = {
  id: string;
  toolId: string;
  status: "requested" | "approved" | "executed" | "failed" | "denied";
  humanApprovalRequired: boolean;
};

export type McpClient = {
  id: string;
  tenantId: string;
  name: string;
  clientType: "service_account" | "interactive" | "agent" | "external";
  ownerUserId?: string;
  allowedScopes: string[];
  status: "active" | "disabled" | "archived";
  metadata: Record<string, unknown>;
};

export type McpToolDefinition = {
  id: string;
  tenantId: string;
  toolName: string;
  description?: string;
  inputSchema: Record<string, unknown>;
  outputSchema: Record<string, unknown>;
  riskLevel: McpTool["riskLevel"];
  requiresHumanApproval: boolean;
  status: "active" | "disabled" | "archived";
  metadata: Record<string, unknown>;
};

export type McpToolPermission = {
  id: string;
  tenantId: string;
  mcpClientId: string;
  mcpToolDefinitionId: string;
  permissionKey: string;
  scopeType: string;
  scopeId: string;
  startsAt?: string;
  endsAt?: string;
  status: "active" | "disabled" | "archived";
  metadata: Record<string, unknown>;
};

export type CaseTransferRequest = {
  id: string;
  portfolio: Portfolio;
  sourceSystem: string;
  sourceCaseReferenceHash: string;
  status:
    | "requested"
    | "awaiting_human_review"
    | "approved"
    | "imported"
    | "rejected";
};

export type DeidentifiedCaseSummary = {
  caseTransferRequestId: string;
  educationalSummary: string;
  caseDateBucket: string;
  excludedIdentifiers: string[];
  redactionStatus: "passed" | "warning" | "blocked";
};

export type ImportedCaseEvidence = {
  activity: Activity;
  provenance: {
    targetResourceId: string;
    sourceSystem: string;
    sourceReferenceHash: string;
  };
};

export type ProvenanceRecord = {
  id: string;
  tenantId: string;
  targetResourceType: string;
  targetResourceId: string;
  sourceSystem: string;
  sourceResourceType: string;
  sourceReferenceHash: string;
  activityType: "imported" | "redacted" | "approved" | "attested" | "synced";
  agentUserId?: string;
  agentOrganisationId?: string;
  occurredAt: string;
  recordedAt: string;
  provenance: Record<string, unknown>;
  metadata: Record<string, unknown>;
};

export type LmsAttendanceImport = {
  session: {
    id: string;
    tenantId: string;
    programmeId: string;
    title: string;
    sessionType: string;
    scheduledStartAt: string;
    scheduledEndAt: string;
    location?: string;
    sourceSystem: string;
    sourceReferenceHash: string;
  };
  attendance: {
    id: string;
    teachingSessionId: string;
    userId: string;
    attendanceStatus: "attended" | "absent" | "excused";
    recordedByUserId?: string;
    evidenceActivityId: string;
    status: "active" | "inactive" | "archived";
    metadata: Record<string, unknown>;
  };
  activity: Activity;
  provenance: {
    targetResourceId: string;
    sourceSystem: string;
    sourceReferenceHash: string;
  };
};

export type HrPlacementImport = {
  placement: {
    id: string;
    portfolioId: string;
    organisationId?: string;
    programmeId?: string;
    placementTitle: string;
    specialty?: string;
    placementType:
      | "hospital"
      | "community"
      | "academic"
      | "simulation"
      | "research"
      | "primary_care";
    startsOn: string;
    endsOn?: string;
    ltftPercent: number;
    supervisorUserId?: string;
    educationalSupervisorUserId?: string;
    status: "active" | "inactive" | "archived";
    metadata: Record<string, unknown>;
  };
  provenance: {
    targetResourceId: string;
    sourceSystem: string;
    sourceReferenceHash: string;
  };
};

export type IntegrationConnection = {
  id: string;
  tenantId: string;
  organisationId?: string;
  connectionType:
    | "ehr"
    | "lms"
    | "hr"
    | "identity_provider"
    | "exam_system"
    | "hospital_case_system";
  vendorName: string;
  protocol:
    | "fhir"
    | "smart_on_fhir"
    | "oauth2"
    | "saml"
    | "oidc"
    | "csv"
    | "sftp"
    | "api"
    | "custom_api";
  baseUrl?: string;
  status: "active" | "disabled" | "archived";
  config: Record<string, unknown>;
  createdByUserId?: string;
  metadata: Record<string, unknown>;
};

export type SmartLaunchSession = {
  id: string;
  tenantId: string;
  integrationConnectionId: string;
  portfolioId: string;
  userId: string;
  launchContext: string;
  issuer: string;
  fhirBaseUrl: string;
  clientId: string;
  redirectUri: string;
  scope: string[];
  state: string;
  codeChallenge: string;
  authorizationUrl: string;
  status: "launch_started" | "authorized" | "failed";
  metadata: Record<string, unknown>;
};

export type SourceResourceReference = {
  id: string;
  caseTransferRequestId: string;
  resourceType:
    | "FHIR_DocumentReference"
    | "FHIR_Encounter"
    | "FHIR_Observation"
    | "FHIR_Provenance"
    | "local_case";
  externalResourceIdHash: string;
  resourceVersion?: string;
  resourceTimestamp?: string;
  metadata: Record<string, unknown>;
};

export type IntegrationServiceAccount = {
  id: string;
  integrationConnectionId: string;
  name: string;
  externalClientId?: string;
  scopes: string[];
  tokenStatus: "active" | "rotation_due" | "revoked";
  lastRotatedAt?: string;
  status: "active" | "disabled";
  metadata: Record<string, unknown>;
};

export type ExternalIdentityLink = {
  id: string;
  tenantId: string;
  userId: string;
  integrationConnectionId: string;
  externalUserId: string;
  externalIdentifierType?: string;
  externalIdentifierValue?: string;
  verifiedAt?: string;
  status: "pending" | "verified" | "disabled";
  metadata: Record<string, unknown>;
};

export type DataSharingAgreement = {
  id: string;
  tenantId: string;
  sourceOrganisationId?: string;
  targetOrganisationId?: string;
  agreementType:
    | "ehr_to_portfolio"
    | "lms_to_portfolio"
    | "hr_to_portfolio"
    | "college_reporting";
  allowedDataCategories: string[];
  prohibitedDataCategories: string[];
  effectiveFrom: string;
  effectiveTo?: string;
  status: "active" | "expired" | "disabled";
  metadata: Record<string, unknown>;
};

export type IntegrationSyncRun = {
  id: string;
  integrationConnectionId: string;
  syncType:
    | "users"
    | "placements"
    | "exam_results"
    | "teaching_attendance"
    | "hospital_cases";
  startedAt: string;
  completedAt?: string;
  status: "running" | "completed" | "failed";
  recordsProcessed: number;
  recordsFailed: number;
  errorSummary?: string;
  metadata: Record<string, unknown>;
};

export type WebhookEvent = {
  id: string;
  integrationConnectionId: string;
  eventType: string;
  externalEventId: string;
  receivedAt: string;
  payloadHash: string;
  processingStatus: "received" | "duplicate" | "processed" | "failed";
  errorMessage?: string;
  metadata: Record<string, unknown>;
};
