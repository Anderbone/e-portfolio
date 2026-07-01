import { StrictMode, useEffect, useState } from "react";
import type { MouseEvent } from "react";
import { createRoot } from "react-dom/client";
import type {
  AssessmentType,
  AssessmentTypeVersion,
  FormCalculationRule,
  FormField,
  FormFieldOption,
  FormSection,
  FormTemplate,
  FormTemplateVersion,
} from "@eportfolio/feature/assessment/types";
import type {
  RequirementProgressSnapshot,
  RequirementSet,
} from "@eportfolio/feature/curriculum/types";
import { createCoverageSnapshot } from "@eportfolio/feature/evidence/service";
import { createPortfolioTimelineView } from "@eportfolio/feature/evidence/ui";
import type {
  Activity,
  ActivityAttachment,
  ActivityComment,
  ActivityCurriculumMapping,
  ActivityFlag,
  ActivityLink,
  ActivityRevision,
  ActivityTag,
  ActivityTemplate,
  ActivityTemplateVersion,
  ActivityTemplateVisibilityRule,
  CaseLogSafetyCheck,
  CareerEntry,
  CoverageSnapshotRecord,
  PdpAction,
  PdpCurriculumMapping,
  PdpItem,
  PdpReview,
  PdpReviewSummary,
  Portfolio,
  PortfolioFolder,
  PortfolioSettings,
  PortfolioType,
  PortfolioTypeVersion,
  ReviewPeriod,
  TrainingStage,
} from "@eportfolio/feature/evidence/types";
import "./style.css";

type WorkflowKey =
  | "assessment"
  | "reviewRequest"
  | "supervisorReport"
  | "msfRelease"
  | "arcpAcknowledge"
  | "aiSuggestion"
  | "export"
  | "hospitalImport"
  | "mcpInvocation";

type WorkflowAction = {
  key: WorkflowKey;
  label: string;
  description: string;
};

type WorkflowResult = {
  id: string;
  label: string;
  status: string;
  detail: string;
};

type RuntimeState = {
  activities: number;
  assessmentRequests: number;
  reviewRequests: number;
  supervisorReports: number;
  msfReports: number;
  arcpEvents: number;
  aiSuggestions: number;
  exportJobs: number;
  importedCases: number;
  mcpInvocations: number;
};

type UserProfileView = {
  userId: string;
  tenantId: string;
  fullName: string;
  displayName: string;
  primaryEmail: string;
  status: string;
  onboardingStatus: string;
  profileCompletedAt?: string;
  metadata?: Record<string, unknown>;
};

type UserIdentifierView = {
  id: string;
  userId: string;
  identifierType: string;
  identifierValue: string;
  issuingBody?: string;
  verifiedAt?: string;
  isPrimary: boolean;
  status: string;
};

type ProfessionalRegistrationView = {
  id: string;
  userId: string;
  profession: string;
  regulator: string;
  registrationNumber: string;
  registrationStatus: string;
  specialty?: string;
  grade?: string;
  verifiedAt?: string;
};

type ProgrammeView = {
  id: string;
  tenantId: string;
  organisationId: string;
  name: string;
  programmeType: string;
  specialty?: string;
  qualificationAwarded?: string;
  status: string;
};

type CohortView = {
  id: string;
  tenantId: string;
  programmeId: string;
  name: string;
  intakeDate?: string;
  expectedCompletionDate?: string;
  status: string;
};

type CohortMembershipView = {
  id: string;
  cohortId: string;
  programmeId?: string;
  userId: string;
  portfolioId?: string;
  joinedAt?: string;
  leftAt?: string;
  status: string;
};

type OrganisationView = {
  id: string;
  tenantId: string;
  parentOrganisationId?: string;
  name: string;
  slug: string;
  organisationType: string;
  externalCode?: string;
  countryCode: string;
  contactEmail?: string;
  status: string;
};

type OrganisationEdgeView = {
  id: string;
  parentOrganisationId: string;
  childOrganisationId: string;
  relationshipType: string;
  startsAt?: string;
  endsAt?: string;
  status: string;
};

type OrganisationMembershipView = {
  id: string;
  organisationId: string;
  userId: string;
  membershipType: string;
  jobTitle?: string;
  startsAt?: string;
  endsAt?: string;
  sourceType?: string;
  sourceReference?: string;
  status: string;
};

type TrainingSiteView = {
  id: string;
  organisationId: string;
  name: string;
  siteType: string;
  contactUserId?: string;
  status: string;
};

type DepartmentView = {
  id: string;
  organisationId: string;
  trainingSiteId?: string;
  name: string;
  specialty?: string;
  code?: string;
  status: string;
};

type OrganisationPlacementView = {
  id: string;
  portfolioId: string;
  organisationId?: string;
  trainingSiteId?: string;
  departmentId?: string;
  programmeId?: string;
  placementTitle: string;
  specialty?: string;
  placementType: string;
  startsOn?: string;
  endsOn?: string;
  ltftPercent: number;
  supervisorUserId?: string;
  educationalSupervisorUserId?: string;
  status: string;
};

type PlacementOpportunityView = {
  id: string;
  placementId: string;
  curriculumNodeId?: string;
  opportunityType: string;
  description?: string;
  expectedExposureLevel?: string;
  status: string;
};

type OrganisationGovernanceView = {
  summary: {
    organisations: number;
    activeOrganisations: number;
    organisationEdges: number;
    activeOrganisationEdges: number;
    organisationMemberships: number;
    activeOrganisationMemberships: number;
    trainingSites: number;
    activeTrainingSites: number;
    departments: number;
    activeDepartments: number;
    placements: number;
    activePlacements: number;
    placementOpportunities: number;
    activePlacementOpportunities: number;
    placementCapacityLtft: number;
    organisationTypes: number;
    membershipTypes: number;
  };
  organisations: OrganisationView[];
  organisationEdges: OrganisationEdgeView[];
  organisationMemberships: OrganisationMembershipView[];
  trainingSites: TrainingSiteView[];
  departments: DepartmentView[];
  placements: OrganisationPlacementView[];
  placementOpportunities: PlacementOpportunityView[];
};

type RoleDefinitionView = {
  id: string;
  key: string;
  name: string;
  isSystemRole: boolean;
  isAssignableByAdmin: boolean;
  isAssignableByTrainee: boolean;
  status: string;
};

type PermissionDefinitionView = {
  id: string;
  key: string;
  resourceType: string;
  action: string;
  riskLevel: string;
  status: string;
};

type RolePermissionDefaultView = {
  id: string;
  roleDefinitionId: string;
  permissionDefinitionId: string;
  allowed: boolean;
  constraints: Record<string, unknown>;
  status: string;
};

type RoleBindingView = {
  id: string;
  userId: string;
  roleDefinitionId: string;
  roleKey?: string;
  scopeType: string;
  scopeId: string;
  assignedByUserId?: string;
  assignmentReason?: string;
  status: string;
  metadata?: Record<string, unknown>;
};

type AccessGrantView = {
  id: string;
  granteeUserId: string;
  resourceType: string;
  resourceId: string;
  permissionKey: string;
  grantType: string;
  grantedByUserId?: string;
  acceptedAt?: string;
  revokedAt?: string;
  status: string;
};

type DelegationView = {
  id: string;
  fromUserId: string;
  toUserId: string;
  scopeType: string;
  scopeId: string;
  permissionKey: string;
  reason?: string;
  status: string;
};

type SupportAccessSessionView = {
  id: string;
  supportUserId: string;
  targetUserId: string;
  reason: string;
  ticketReference?: string;
  startsAt: string;
  endsAt: string;
  approvedByUserId?: string;
  status: string;
  readOnly: boolean;
};

type IdentityGovernanceView = {
  summary: {
    userProfiles: number;
    activeUsers: number;
    completedProfiles: number;
    verifiedIdentifiers: number;
    activeProfessionalRegistrations: number;
    roleDefinitions: number;
    permissionDefinitions: number;
    highRiskPermissions: number;
    rolePermissionDefaults: number;
    activeRoleBindings: number;
    activeAccessGrants: number;
    activeDelegations: number;
    activeSupportSessions: number;
    programmes: number;
    cohorts: number;
    activeCohortMemberships: number;
  };
  userProfiles: UserProfileView[];
  userIdentifiers: UserIdentifierView[];
  professionalRegistrations: ProfessionalRegistrationView[];
  programmes: ProgrammeView[];
  cohorts: CohortView[];
  cohortMemberships: CohortMembershipView[];
  roleDefinitions: RoleDefinitionView[];
  permissionDefinitions: PermissionDefinitionView[];
  rolePermissionDefaults: RolePermissionDefaultView[];
  roleBindings: RoleBindingView[];
  accessGrants: AccessGrantView[];
  delegations: DelegationView[];
  supportAccessSessions: SupportAccessSessionView[];
};

type IdentityPermissionAuditEntryView = {
  id: string;
  userId: string;
  displayName?: string;
  permissionKey: string;
  resourceType: string;
  action: string;
  riskLevel: string;
  scopeType: string;
  scopeId: string;
  sourceType: string;
  sourceStatus: string;
  decision: string;
  reason: string;
  evidence: string[];
};

type IdentityPermissionAuditReportView = {
  generatedAt: string;
  summary: {
    entries: number;
    allowed: number;
    pending: number;
    blocked: number;
    highRisk: number;
    restricted: number;
    usersCovered: number;
    sourceTypes: Record<string, number>;
  };
  entries: IdentityPermissionAuditEntryView[];
};

type RoleKey = "supervisor" | "reviewer" | "admin" | "hospital";

type WorklistRow = {
  id: string;
  label: string;
  status: string;
  detail: string;
  resourceType: string;
};

type WorklistDetail = WorklistRow & {
  nextAction: string;
  fields: { label: string; value: string }[];
};

type RoleWorklists = Record<RoleKey, WorklistRow[]>;

type AssessmentRequestView = {
  id: string;
  assessorEmail?: string;
  assessorName?: string;
  status: string;
  expiresAt: string;
  submittedFormSubmissionId?: string;
};

type FormCurriculumMappingView = {
  id: string;
  formSubmissionId: string;
  curriculumNodeId: string;
  mappedByUserId?: string;
  status: string;
  metadata?: Record<string, unknown>;
};

type MsfReportView = {
  id: string;
  responseCount: number;
  releaseStatus: string;
  narrativeSummary: string;
  msfType?: string;
};

type PatientFeedbackInviteView = {
  id: string;
  token?: string;
  raterEmail?: string;
  raterName?: string;
  raterPhone?: string;
  status?: string;
  expiresAt?: string;
};

type PatientFeedbackContactInput = {
  email: string;
  phone: string;
};

type ArcpOutcomeView = {
  arcpEventId: string;
  reviewDate: string;
  eventStatus: string;
  outcomeCode: string;
  outcomeLabel: string;
  outcomeStatus: string;
};

type ArcpEventView = {
  id: string;
  reviewDate: string;
  reviewPeriodStart: string;
  reviewPeriodEnd: string;
  status: string;
};

type ArcpReviewerAssignmentView = {
  id: string;
  arcpEventId: string;
  arcpPanelId?: string;
  reviewerUserId: string;
  assignedByUserId: string;
  assignedAt: string;
  status: string;
};

type ArcpAccessWindowView = {
  id: string;
  arcpEventId: string;
  userId: string;
  portfolioId: string;
  startsAt: string;
  endsAt: string;
  grantedByUserId: string;
  status: string;
  revokedAt?: string;
};

type ArcpPreparationCheckView = {
  id: string;
  arcpEventId: string;
  checkKey: string;
  checkStatus: string;
  message?: string;
  generatedAt: string;
  resolvedAt?: string;
};

type PortfolioDashboardSnapshotView = {
  id: string;
  portfolioId: string;
  reviewPeriodId?: string;
  snapshotDate: string;
  metrics: Record<string, unknown>;
  generatedAt: string;
};

type TimelineFilters = {
  activityType: string;
  visibility: string;
  status: string;
  curriculumNodeId: string;
  search: string;
  dateFrom: string;
  dateTo: string;
};

const activityTypeOptions = [
  { value: "reflection", label: "Reflection" },
  { value: "case_log", label: "Case log" },
  { value: "certificate", label: "Certificate upload" },
  { value: "supervision_note", label: "Supervision note" },
  { value: "qip", label: "QIP" },
  { value: "teaching_attendance", label: "Teaching attendance" },
  { value: "imported_hospital_case", label: "Imported hospital case" },
] as const;
type ActivityTypeOptionValue = (typeof activityTypeOptions)[number]["value"];
const activityVisibilityOptions = [
  { value: "supervisor_visible", label: "Supervisor visible" },
  { value: "reviewer_visible", label: "Reviewer visible" },
  { value: "organisation_visible", label: "Organisation visible" },
  { value: "private", label: "Private draft scope" },
] as const;
const activityContextLabels = {
  reflection: { date: "Reflection date", detail: "Reflection focus" },
  case_log: { date: "Encounter date", detail: "Clinical setting" },
  certificate: { date: "Certificate date", detail: "Provider" },
  supervision_note: { date: "Session date", detail: "Supervisor" },
  qip: { date: "QIP date", detail: "QIP topic" },
  teaching_attendance: { date: "Teaching date", detail: "Teaching topic" },
  imported_hospital_case: { date: "Import date", detail: "Source system" },
} as const satisfies Record<
  ActivityTypeOptionValue,
  { date: string; detail: string }
>;

const caseLogDatePrecisionOptions = [
  { value: "day", label: "Day" },
  { value: "month", label: "Month" },
  { value: "quarter", label: "Quarter" },
  { value: "year", label: "Year" },
  { value: "unknown", label: "Unknown" },
] as const;
const caseLogTraineeRoleOptions = [
  { value: "observer", label: "Observer" },
  { value: "assistant", label: "Assistant" },
  { value: "primary", label: "Primary" },
  { value: "supervised_primary", label: "Supervised primary" },
] as const;

type ProgrammeDashboardSnapshotView = {
  id: string;
  tenantId: string;
  programmeId: string;
  cohortId?: string;
  snapshotDate: string;
  metrics: Record<string, unknown>;
  generatedAt: string;
};

type OrganisationDashboardSnapshotView = {
  id: string;
  tenantId: string;
  organisationId: string;
  snapshotDate: string;
  metrics: Record<string, unknown>;
  generatedAt: string;
};

type ArcpOutcomeFormView = {
  arcpEventId: string;
  reviewDate: string;
  formSubmissionId?: string;
  formStatus: string;
  validationStatus: string;
  outcomeCode: string;
  outcomeLabel: string;
  outcomeStatus: string;
  signed: boolean;
  released: boolean;
};

type ArcpEvidencePackageView = {
  arcpEventId: string;
  generatedAt: string;
  packageStatus: string;
  includedActivityIds: string[];
  reviewDate: string;
  pdpSummary?: PdpReviewSummary;
  includedActivities: {
    id: string;
    title: string;
    activityType: string;
    submissionStatus: string;
  }[];
};

type ArcpReviewerNoteView = {
  id: string;
  arcpEventId: string;
  reviewerUserId: string;
  noteText: string;
  visibility: string;
  createdAt: string;
};

type ArcpAppealView = {
  id: string;
  arcpEventId: string;
  portfolioId: string;
  raisedByUserId: string;
  raisedAt: string;
  appealReason: string;
  status: string;
  outcomeNotes?: string;
  resolvedAt?: string;
};

type ArcpActionItemView = {
  id: string;
  arcpEventId: string;
  assignedToUserId: string;
  title: string;
  description?: string;
  dueDate?: string;
  status: string;
  linkedPdpItemId?: string;
};

type NotificationView = {
  id: string;
  notificationType: string;
  channel: string;
  templateKey?: string;
  subject?: string;
  recipientEmail?: string;
  recipientPhone?: string;
  recipientName?: string;
  title: string;
  body?: string;
  resourceType?: string;
  resourceId?: string;
  scheduledAt?: string;
  sentAt?: string;
  status: string;
  createdAt: string;
  readAt?: string;
};

type NotificationTemplateView = {
  id: string;
  key: string;
  channel: string;
  subjectTemplate: string;
  bodyTemplate: string;
  status: string;
};

type NotificationTemplateUpdate = {
  key: string;
  channel: string;
  subjectTemplate: string;
  bodyTemplate: string;
  status: string;
};

type NotificationPreferenceView = {
  id: string;
  notificationType: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
  smsEnabled: boolean;
  digestFrequency: string;
  status: string;
};

type TaskView = {
  id: string;
  assignedToUserId: string;
  taskType: string;
  title: string;
  description?: string;
  dueAt?: string;
  priority: string;
  status: string;
  resourceType: string;
  resourceId: string;
};

type WorkflowEventView = {
  id: string;
  workflowKey: string;
  eventType: string;
  resourceType: string;
  resourceId: string;
  occurredAt: string;
  payload?: Record<string, unknown>;
};

type WorkflowRuleView = {
  id: string;
  ruleKey: string;
  triggerEventType: string;
  status: string;
};

type ReviewRequestView = {
  id: string;
  reviewType: string;
  reviewerUserId?: string;
  reviewerEmail?: string;
  message?: string;
  status: string;
};

type SupervisorReportView = {
  id: string;
  reportType: string;
  supervisorUserId: string;
  status: string;
  submittedAt?: string;
  pdpSummary?: PdpReviewSummary;
};

type SupervisorRelationshipView = {
  id: string;
  supervisorUserId: string;
  supervisorRole: string;
  startsOn?: string;
  endsOn?: string;
  acceptedAt?: string;
  endedAt?: string;
  status: string;
};

type SupervisorRelationshipEventView = {
  id: string;
  supervisorRelationshipId: string;
  eventType: string;
  actorUserId?: string;
  eventAt: string;
  notes?: string;
};

type ExportJobView = {
  id: string;
  requestedByUserId: string;
  exportType: string;
  resourceType: string;
  resourceId: string;
  filters?: {
    arcpEventId?: string;
    packageStatus?: string;
    packageGeneratedAt?: string;
    includedActivityCount?: number;
    actions?: string[];
    includeAttachments?: boolean;
    includeAuditTrail?: boolean;
    reportKey?: string;
    includeHeaders?: boolean;
  };
  status: string;
  fileId?: string;
  file?: {
    originalFilename?: string;
    mimeType?: string;
    sizeBytes?: number;
    sha256Hash?: string;
  };
  requestedAt?: string;
  completedAt?: string;
};

type ExportAuditEventView = {
  actorUserId: string;
  action: string;
  resourceType: string;
  resourceId: string;
};

type ImportedCaseView = {
  activity: {
    id: string;
    title: string;
    summary?: string;
    body?: {
      dataSharingAgreementStatus?: string;
      revokedAt?: string;
      revocationReason?: string;
      traineeReviewStatus?: string;
      traineeReviewedAt?: string;
      traineeReviewedByUserId?: string;
      traineeReviewOutcome?: string;
    };
    submissionStatus: string;
  };
  provenance: {
    sourceSystem: string;
    sourceReferenceHash: string;
  };
};

type ProvenanceRecordView = {
  id: string;
  tenantId: string;
  targetResourceType: string;
  targetResourceId: string;
  sourceSystem: string;
  sourceResourceType: string;
  sourceReferenceHash: string;
  activityType: string;
  agentUserId?: string;
  agentOrganisationId?: string;
  occurredAt: string;
  recordedAt: string;
  provenance?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
};

type McpInvocationView = {
  id: string;
  toolId: string;
  status: string;
  humanApprovalRequired: boolean;
};

type McpClientView = {
  id: string;
  tenantId: string;
  name: string;
  clientType: string;
  ownerUserId?: string;
  allowedScopes: string[];
  status: string;
  metadata?: Record<string, unknown>;
};

type McpToolDefinitionView = {
  id: string;
  tenantId: string;
  toolName: string;
  description?: string;
  riskLevel: string;
  requiresHumanApproval: boolean;
  status: string;
  metadata?: Record<string, unknown>;
};

type McpToolPermissionView = {
  id: string;
  tenantId: string;
  mcpClientId: string;
  mcpToolDefinitionId: string;
  permissionKey: string;
  scopeType: string;
  scopeId: string;
  status: string;
  metadata?: Record<string, unknown>;
};

type IntegrationConnectionView = {
  id: string;
  tenantId: string;
  organisationId?: string;
  connectionType: string;
  vendorName: string;
  protocol: string;
  baseUrl?: string;
  status: string;
};

type IntegrationSyncRunView = {
  id: string;
  integrationConnectionId: string;
  syncType: string;
  startedAt: string;
  completedAt?: string;
  status: string;
  recordsProcessed: number;
  recordsFailed: number;
  errorSummary?: string;
};

type WebhookEventView = {
  id: string;
  integrationConnectionId: string;
  eventType: string;
  externalEventId: string;
  receivedAt: string;
  payloadHash: string;
  processingStatus: string;
  errorMessage?: string;
  metadata?: Record<string, unknown>;
};

type IntegrationGovernanceAuditSummaryView = {
  integrationConnections: number;
  activeConnections: number;
  dataSharingAgreements: number;
  activeDataSharingAgreements: number;
  revokedImportedCases: number;
  provenanceRecords: number;
  rawIdentifierRecords: number;
  webhookEvents: number;
  failedWebhookEvents: number;
  syncRuns: number;
  failedSyncRuns: number;
  mcpClients: number;
  activeMcpClients: number;
  mcpTools: number;
  highRiskMcpTools: number;
  mcpToolPermissions: number;
  mcpApprovalRequests: number;
  securityEvents: number;
};

type IntegrationGovernanceFindingView = {
  key: string;
  severity: string;
  message: string;
  resourceType: string;
  resourceId?: string;
};

type IntegrationGovernanceAuditView = {
  summary: IntegrationGovernanceAuditSummaryView;
  findings: IntegrationGovernanceFindingView[];
  dataSharingAgreements: DataSharingAgreementView[];
  provenanceRecords: ProvenanceRecordView[];
  syncRuns: IntegrationSyncRunView[];
  webhookEvents: WebhookEventView[];
  mcp: {
    clients: McpClientView[];
    tools: McpToolDefinitionView[];
    permissions: McpToolPermissionView[];
    invocations: McpInvocationView[];
  };
  securityEvents: SecurityEventView[];
};

type SmartLaunchSessionView = {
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
  status: string;
  metadata?: Record<string, unknown>;
};

type SourceResourceReferenceView = {
  id: string;
  caseTransferRequestId: string;
  resourceType: string;
  externalResourceIdHash: string;
  resourceVersion?: string;
  resourceTimestamp?: string;
  metadata?: Record<string, unknown>;
};

type LmsAttendanceImportView = {
  session: {
    id: string;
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
    attendanceStatus: string;
    userId: string;
    status: string;
  };
  activity: {
    id: string;
    title: string;
    submissionStatus: string;
  };
  provenance: {
    sourceSystem: string;
    sourceReferenceHash: string;
  };
};

type HrPlacementImportView = {
  placement: {
    id: string;
    placementTitle: string;
    specialty?: string;
    placementType: string;
    startsOn: string;
    endsOn?: string;
    ltftPercent: number;
    supervisorUserId?: string;
    educationalSupervisorUserId?: string;
    status: string;
  };
  provenance: {
    sourceSystem: string;
    sourceReferenceHash: string;
  };
};

type IntegrationServiceAccountView = {
  id: string;
  integrationConnectionId: string;
  name: string;
  externalClientId?: string;
  scopes: string[];
  tokenStatus: string;
  lastRotatedAt?: string;
  status: string;
};

type ExternalIdentityLinkView = {
  id: string;
  tenantId: string;
  userId: string;
  integrationConnectionId: string;
  externalUserId: string;
  externalIdentifierType?: string;
  externalIdentifierValue?: string;
  verifiedAt?: string;
  status: string;
};

type DataSharingAgreementView = {
  id: string;
  tenantId: string;
  agreementType: string;
  allowedDataCategories: string[];
  prohibitedDataCategories: string[];
  effectiveFrom: string;
  effectiveTo?: string;
  status: string;
  metadata?: Record<string, unknown>;
};

type AiSuggestionView = {
  id: string;
  suggestionType: string;
  confidence: number;
  status: string;
  label: string;
  reviewedByUserId?: string;
  reviewedAt?: string;
  suggestion?: {
    summaryText?: string;
    feedbackText?: string;
    gapSummaryText?: string;
    pdpTitle?: string;
    objective?: string;
    actionPlan?: string;
    certificateName?: string;
    provider?: string;
    issuedOn?: string;
    expiresOn?: string;
    targetFormType?: string;
    suggestedAnswers?: { fieldKey?: string; value?: string }[];
    crosswalkName?: string;
    oldCurriculumVersionId?: string;
    newCurriculumVersionId?: string;
    crosswalkItems?: { oldNodeId?: string; newNodeId?: string }[];
    reportTitle?: string;
    reportingQuestion?: string;
    queryPlan?: string[];
    safeSqlPreview?: string;
    deidentifiedTitle?: string;
    deidentifiedSummary?: string;
    redactionActions?: string[];
    sensitiveDataRemoved?: string[];
    supervisorSummaryTitle?: string;
    strengths?: string[];
    developmentNeeds?: string[];
    sourceReportIds?: string[];
    pdpItemCount?: number;
    readinessStatus?: string;
    blockers?: string[];
    warnings?: string[];
    citedActivityIds?: string[];
    sourceIncludedActivityIds?: string[];
    packageGeneratedAt?: string;
    source?: string;
    review?: {
      decision?: string;
      reviewerUserId?: string;
      rationale?: string;
    };
    edit?: {
      originalSummaryText?: string;
      editedSummaryText?: string;
      reviewerUserId?: string;
      rationale?: string;
    };
  };
};

type AiModelRunView = {
  modelProvider: string;
  modelName: string;
  promptVersion: string;
  inputHash: string;
  outputHash: string;
  tokenInputCount: number;
  tokenOutputCount: number;
  estimatedCost: string;
  latencyMs: number;
  createdAt: string;
  suggestionId?: string;
};

type AiJobView = {
  id: string;
  requestedByUserId: string;
  purpose: string;
  inputResourceType: string;
  inputResourceId: string;
  status: string;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
};

type AiUsageLedgerView = {
  userId: string;
  purpose: string;
  tokenCount: number;
  estimatedCost: string;
  billable: boolean;
  suggestionId?: string;
};

type AiPolicyGovernanceView = {
  policy: {
    id: string;
    policyKey: string;
    allowedPurposes: string[];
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

type AiEvidenceSummaryView = {
  id: string;
  portfolioId: string;
  reviewPeriodId?: string;
  summaryType: string;
  summaryText: string;
  citedActivityIds: string[];
  citedFormSubmissionIds: string[];
  status: string;
  sourceSuggestionId: string;
  reviewedByUserId?: string;
  reviewedAt?: string;
  reviewRationale?: string;
};

type AiRedactionFindingView = {
  id: string;
  activityId: string;
  findingType: string;
  severity: string;
  textSpanHash: string;
  suggestedReplacement: string;
  status: string;
  reviewedByUserId?: string;
  reviewedAt?: string;
};

type AiAuditEventView = {
  actorUserId: string;
  actorRoleKey?: string;
  action: string;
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

type AiAuditReadEventView = {
  id: string;
  actorUserId: string;
  resourceType: string;
  resourceId: string;
  portfolioId?: string;
  reason?: string;
  ipAddress?: string;
  occurredAt?: string;
};

type SecurityEventView = {
  id: string;
  tenantId: string;
  userId?: string;
  eventType: string;
  severity: string;
  metadata: Record<string, unknown>;
  occurredAt: string;
  ipAddress?: string;
  userAgent?: string;
};

type CompliancePassportItemView = {
  key: string;
  label: string;
  status: string;
  evidenceCount: number;
};

type CompliancePassportView = {
  portfolioId: string;
  generatedAt: string;
  readinessStatus: string;
  redactionReady: boolean;
  redactionBlockers: string[];
  mandatoryItems: CompliancePassportItemView[];
  certificates: {
    name: string;
    status: string;
    expiresAt?: string;
  }[];
  examResults: {
    examName: string;
    resultStatus: string;
    dietDate?: string;
  }[];
  trainingTime: {
    recordType: string;
    status: string;
    startsOn?: string;
    endsOn?: string;
    percentage?: number;
  }[];
};

type ArcpReadinessView = {
  portfolioId: string;
  generatedAt: string;
  status: string;
  mandatoryComplete: number;
  mandatoryTotal: number;
  examResultCount: number;
  certificateCount: number;
  trainingTimeRecordCount: number;
  blockers: string[];
  warnings: string[];
};

type ImportAdminStateView = {
  portfolioStatus: string;
  templates: {
    id: string;
    name: string;
    importType: string;
    status: string;
  }[];
  batches: {
    id: string;
    importType: string;
    sourceSystem: string;
    status: string;
  }[];
  rows: {
    id: string;
    rowNumber?: number;
    sourceIdentifier: string;
    validationStatus: string;
    importStatus: string;
    errorMessage?: string;
    targetResourceType?: string;
  }[];
  errorRows: {
    id: string;
    rowNumber?: number;
    sourceIdentifier: string;
    validationStatus: string;
    importStatus: string;
    errorMessage?: string;
    targetResourceType?: string;
  }[];
  retentionPolicies: {
    id: string;
    resourceType: string;
    retentionPeriodMonths: number;
    archiveAfterMonths?: number;
    deleteAfterMonths?: number;
    legalBasis: string;
    status: string;
  }[];
};

type ArchiveJobView = {
  id: string;
  tenantId: string;
  resourceType: string;
  resourceId: string;
  policyId?: string;
  status: string;
  startedAt?: string;
  completedAt?: string;
};

type ExamAdminStateView = {
  examTypes: {
    id: string;
    code: string;
    name: string;
    status: string;
  }[];
  examDiets: {
    id: string;
    examTypeId: string;
    dietLabel: string;
    examDate?: string;
    status: string;
  }[];
  examResults: {
    id: string;
    examName: string;
    resultStatus: string;
    score?: string;
    resultDate?: string;
    sourceReference: string;
    visibleToTrainee: boolean;
  }[];
};

type MandatoryEvidenceAdminStateView = {
  mandatoryEvidenceItems: {
    id: string;
    name: string;
    description?: string;
    renewalIntervalMonths?: number;
    status: string;
  }[];
  certificationRecords: {
    id: string;
    certificateName: string;
    provider?: string;
    expiresOn?: string;
    verificationStatus: string;
  }[];
};

type TrainingTimeStateView = {
  records: {
    id: string;
    recordType: string;
    startsOn: string;
    endsOn?: string;
    percentage: number;
    reason?: string;
    status: string;
  }[];
};

const demoPortfolio: Portfolio = {
  id: "10000000-0000-0000-0000-000000000005",
  tenantId: "10000000-0000-0000-0000-000000000001",
  portfolioTypeId: "10000000-0000-0000-0000-000000000135",
  portfolioTypeVersionId: "10000000-0000-0000-0000-000000000136",
  ownerUserId: "trainee_1",
  programmeId: "10000000-0000-0000-0000-000000000004",
  title: "CT1 Psychiatry Portfolio",
  trainingStartDate: "2026-08-05",
  expectedCompletionDate: "2029-08-03",
  status: "active",
  visibility: "private",
  currentTrainingLevel: "CT1",
};

const rolePages: Record<
  RoleKey,
  { title: string; status: string; actions: WorkflowAction[] }
> = {
  supervisor: {
    title: "Supervisor workspace",
    status: "1 ESR due",
    actions: [
      {
        key: "assessment",
        label: "Run WPBA",
        description: "Create and submit an external assessment request.",
      },
      {
        key: "reviewRequest",
        label: "Request review",
        description: "Open an educational supervisor review request.",
      },
      {
        key: "supervisorReport",
        label: "Submit ESR",
        description: "Submit the educational supervisor report.",
      },
    ],
  },
  reviewer: {
    title: "Reviewer workspace",
    status: "Access window open",
    actions: [
      {
        key: "arcpAcknowledge",
        label: "Acknowledge outcome",
        description: "Release and acknowledge the ARCP outcome.",
      },
    ],
  },
  admin: {
    title: "Admin workspace",
    status: "Panel scheduled",
    actions: [
      {
        key: "msfRelease",
        label: "Release MSF",
        description: "Release an anonymised 360 feedback report.",
      },
      {
        key: "aiSuggestion",
        label: "Accept AI mapping",
        description: "Create and accept a governed AI suggestion.",
      },
      {
        key: "export",
        label: "Request export",
        description: "Create a portfolio export job and audit event.",
      },
    ],
  },
  hospital: {
    title: "Hospital transfer review",
    status: "Awaiting human review",
    actions: [
      {
        key: "hospitalImport",
        label: "Import case",
        description: "Approve a de-identified hospital case import.",
      },
      {
        key: "mcpInvocation",
        label: "Request MCP approval",
        description: "Create a high-risk MCP approval request.",
      },
    ],
  },
};

const emptyRuntimeState: RuntimeState = {
  activities: 0,
  assessmentRequests: 0,
  reviewRequests: 0,
  supervisorReports: 0,
  msfReports: 0,
  arcpEvents: 0,
  aiSuggestions: 0,
  exportJobs: 0,
  importedCases: 0,
  mcpInvocations: 0,
};

const emptyRoleWorklists: RoleWorklists = {
  supervisor: [],
  reviewer: [],
  admin: [],
  hospital: [],
};

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [portfolio, setPortfolio] = useState<Portfolio>(demoPortfolio);
  const [portfolioSettings, setPortfolioSettings] =
    useState<PortfolioSettings | null>(null);
  const [portfolioTypes, setPortfolioTypes] = useState<PortfolioType[]>([]);
  const [portfolioTypeVersions, setPortfolioTypeVersions] = useState<
    PortfolioTypeVersion[]
  >([]);
  const [activityTemplates, setActivityTemplates] = useState<ActivityTemplate[]>([]);
  const [activityTemplateVersions, setActivityTemplateVersions] = useState<
    ActivityTemplateVersion[]
  >([]);
  const [activityTemplateVisibilityRules, setActivityTemplateVisibilityRules] =
    useState<ActivityTemplateVisibilityRule[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [trainingStages, setTrainingStages] = useState<TrainingStage[]>([]);
  const [portfolioFolders, setPortfolioFolders] = useState<PortfolioFolder[]>([]);
  const [reviewPeriods, setReviewPeriods] = useState<ReviewPeriod[]>([]);
  const [careerEntries, setCareerEntries] = useState<CareerEntry[]>([]);
  const [activityAttachments, setActivityAttachments] = useState<
    ActivityAttachment[]
  >([]);
  const [activityComments, setActivityComments] = useState<ActivityComment[]>(
    [],
  );
  const [activityRevisions, setActivityRevisions] = useState<
    ActivityRevision[]
  >([]);
  const [activityCurriculumMappings, setActivityCurriculumMappings] = useState<
    ActivityCurriculumMapping[]
  >([]);
  const [activityFlags, setActivityFlags] = useState<ActivityFlag[]>([]);
  const [activityLinks, setActivityLinks] = useState<ActivityLink[]>([]);
  const [activityTags, setActivityTags] = useState<ActivityTag[]>([]);
  const [caseLogSafetyChecks, setCaseLogSafetyChecks] = useState<
    CaseLogSafetyCheck[]
  >([]);
  const [timelineFilters, setTimelineFilters] = useState<TimelineFilters>({
    activityType: "",
    visibility: "",
    status: "",
    curriculumNodeId: "",
    search: "",
    dateFrom: "",
    dateTo: "",
  });
  const [pdpItems, setPdpItems] = useState<PdpItem[]>([]);
  const [pdpCurriculumMappings, setPdpCurriculumMappings] = useState<
    PdpCurriculumMapping[]
  >([]);
  const [pdpActions, setPdpActions] = useState<PdpAction[]>([]);
  const [pdpReviews, setPdpReviews] = useState<PdpReview[]>([]);
  const [pdpReviewSummary, setPdpReviewSummary] =
    useState<PdpReviewSummary | null>(null);
  const [pdpStatus, setPdpStatus] = useState("Loading PDP...");
  const [coverageSnapshots, setCoverageSnapshots] = useState<
    CoverageSnapshotRecord[]
  >([]);
  const [coverageSnapshotStatus, setCoverageSnapshotStatus] = useState(
    "Loading coverage snapshots...",
  );
  const [requirementSets, setRequirementSets] = useState<RequirementSet[]>([]);
  const [requirementProgressSnapshots, setRequirementProgressSnapshots] =
    useState<RequirementProgressSnapshot[]>([]);
  const [requirementProgressStatus, setRequirementProgressStatus] = useState(
    "Loading requirement progress...",
  );
  const [title, setTitle] = useState("Initial assessment case");
  const [summary, setSummary] = useState(
    "Adult outpatient assessment with de-identified learning points.",
  );
  const [activityType, setActivityType] = useState("case_log");
  const [activityVisibility, setActivityVisibility] =
    useState("supervisor_visible");
  const [activityContextDate, setActivityContextDate] = useState("");
  const [activityContextDetail, setActivityContextDetail] =
    useState("Outpatient clinic");
  const [caseLogDatePrecision, setCaseLogDatePrecision] = useState("day");
  const [caseLogSpecialty, setCaseLogSpecialty] = useState(
    "General adult psychiatry",
  );
  const [caseLogPatientAgeBand, setCaseLogPatientAgeBand] = useState("18-25");
  const [caseLogDiagnosisCategory, setCaseLogDiagnosisCategory] =
    useState("Mood disorder");
  const [caseLogProcedureCategory, setCaseLogProcedureCategory] =
    useState("Risk assessment");
  const [caseLogTraineeRole, setCaseLogTraineeRole] =
    useState("supervised_primary");
  const [caseLogDeidentifiedConfirmed, setCaseLogDeidentifiedConfirmed] =
    useState(true);
  const [activityCommentText, setActivityCommentText] = useState(
    "Supervisor follow-up noted.",
  );
  const [activityFlagType, setActivityFlagType] = useState("needs_review");
  const [activityLinkType, setActivityLinkType] = useState("follow_up");
  const [activityTagName, setActivityTagName] = useState("priority reflection");
  const [activityAttachmentFilename, setActivityAttachmentFilename] = useState(
    "supervision-note.pdf",
  );
  const [activityAttachmentContent, setActivityAttachmentContent] = useState(
    "Runtime supervision note attachment content.",
  );
  const [activityAttachmentFile, setActivityAttachmentFile] =
    useState<File | null>(null);
  const [
    activityAttachmentStorageProvider,
    setActivityAttachmentStorageProvider,
  ] = useState("runtime");
  const [activityAttachmentStorageBucket, setActivityAttachmentStorageBucket] =
    useState("");
  const [activitySignedDownloadUrls, setActivitySignedDownloadUrls] = useState<
    Record<string, string>
  >({});
  const [evidenceStatus, setEvidenceStatus] = useState(
    "Loading evidence API...",
  );
  const [runningWorkflow, setRunningWorkflow] = useState<WorkflowKey | null>(
    null,
  );
  const [workflowResults, setWorkflowResults] = useState<WorkflowResult[]>([]);
  const [runtimeState, setRuntimeState] =
    useState<RuntimeState>(emptyRuntimeState);
  const [worklists, setWorklists] = useState<RoleWorklists>(emptyRoleWorklists);
  const [assessmentRequests, setAssessmentRequests] = useState<
    AssessmentRequestView[]
  >([]);
  const [formCurriculumMappings, setFormCurriculumMappings] = useState<
    FormCurriculumMappingView[]
  >([]);
  const [formTemplates, setFormTemplates] = useState<FormTemplate[]>([]);
  const [formTemplateVersions, setFormTemplateVersions] = useState<
    FormTemplateVersion[]
  >([]);
  const [formSections, setFormSections] = useState<FormSection[]>([]);
  const [formFields, setFormFields] = useState<FormField[]>([]);
  const [formFieldOptions, setFormFieldOptions] = useState<FormFieldOption[]>(
    [],
  );
  const [formCalculationRules, setFormCalculationRules] = useState<
    FormCalculationRule[]
  >([]);
  const [assessmentTypes, setAssessmentTypes] = useState<AssessmentType[]>([]);
  const [assessmentTypeVersions, setAssessmentTypeVersions] = useState<
    AssessmentTypeVersion[]
  >([]);
  const [formBuilderStatus, setFormBuilderStatus] = useState(
    "Loading form builder...",
  );
  const [assessorEmail, setAssessorEmail] = useState("assessor@example.com");
  const [assessmentStatus, setAssessmentStatus] = useState(
    "Loading assessments...",
  );
  const [externalAssessment, setExternalAssessment] = useState<{
    requestId: string;
    token: string;
  } | null>(null);
  const [msfReports, setMsfReports] = useState<MsfReportView[]>([]);
  const [msfStatus, setMsfStatus] = useState("Loading MSF reports...");
  const [patientFeedbackReports, setPatientFeedbackReports] = useState<
    MsfReportView[]
  >([]);
  const [patientFeedbackStatus, setPatientFeedbackStatus] = useState(
    "Loading patient feedback...",
  );
  const [patientFeedbackInvites, setPatientFeedbackInvites] = useState<
    PatientFeedbackInviteView[]
  >([]);
  const [patientFeedbackContacts, setPatientFeedbackContacts] = useState<
    PatientFeedbackContactInput[]
  >([
    { email: "patient-1@example.com", phone: "+447700900001" },
    { email: "patient-2@example.com", phone: "+447700900002" },
  ]);
  const [
    selectedPatientFeedbackContactIndex,
    setSelectedPatientFeedbackContactIndex,
  ] = useState<number | null>(null);
  const [publicPatientFeedbackStatus, setPublicPatientFeedbackStatus] =
    useState("Ready to submit patient feedback.");
  const [arcpEvents, setArcpEvents] = useState<ArcpEventView[]>([]);
  const [arcpScheduleStatus, setArcpScheduleStatus] = useState(
    "Loading ARCP events...",
  );
  const [arcpReviewerAssignments, setArcpReviewerAssignments] = useState<
    ArcpReviewerAssignmentView[]
  >([]);
  const [arcpAssignmentStatus, setArcpAssignmentStatus] = useState(
    "Loading ARCP reviewer assignments...",
  );
  const [arcpAccessWindows, setArcpAccessWindows] = useState<
    ArcpAccessWindowView[]
  >([]);
  const [arcpAccessWindowStatus, setArcpAccessWindowStatus] = useState(
    "Loading ARCP access windows...",
  );
  const [arcpPreparationChecks, setArcpPreparationChecks] = useState<
    ArcpPreparationCheckView[]
  >([]);
  const [arcpPreparationStatus, setArcpPreparationStatus] = useState(
    "Loading ARCP preparation checks...",
  );
  const [arcpOutcomes, setArcpOutcomes] = useState<ArcpOutcomeView[]>([]);
  const [arcpStatus, setArcpStatus] = useState("Loading ARCP outcomes...");
  const [arcpOutcomeForm, setArcpOutcomeForm] =
    useState<ArcpOutcomeFormView | null>(null);
  const [arcpOutcomeFormStatus, setArcpOutcomeFormStatus] = useState(
    "Loading ARCP outcome form...",
  );
  const [arcpEvidencePackage, setArcpEvidencePackage] =
    useState<ArcpEvidencePackageView | null>(null);
  const [arcpPackageStatus, setArcpPackageStatus] = useState(
    "Loading ARCP evidence package...",
  );
  const [arcpReviewerNotes, setArcpReviewerNotes] = useState<
    ArcpReviewerNoteView[]
  >([]);
  const [arcpNotesStatus, setArcpNotesStatus] = useState(
    "Loading ARCP reviewer notes...",
  );
  const [arcpAppeals, setArcpAppeals] = useState<ArcpAppealView[]>([]);
  const [arcpAppealStatus, setArcpAppealStatus] = useState(
    "Loading ARCP appeals...",
  );
  const [arcpActionItems, setArcpActionItems] = useState<ArcpActionItemView[]>(
    [],
  );
  const [arcpActionItemStatus, setArcpActionItemStatus] = useState(
    "Loading ARCP action items...",
  );
  const [arcpProfilePrompts, setArcpProfilePrompts] = useState<
    ArcpActionItemView[]
  >([]);
  const [arcpProfilePromptStatus, setArcpProfilePromptStatus] = useState(
    "Loading ARCP profile prompts...",
  );
  const [notifications, setNotifications] = useState<NotificationView[]>([]);
  const [adminNotifications, setAdminNotifications] = useState<
    NotificationView[]
  >([]);
  const [adminNotificationStatus, setAdminNotificationStatus] = useState(
    "Loading admin notifications...",
  );
  const [notificationTemplates, setNotificationTemplates] = useState<
    NotificationTemplateView[]
  >([]);
  const [notificationTemplateStatus, setNotificationTemplateStatus] = useState(
    "Loading notification templates...",
  );
  const [notificationStatus, setNotificationStatus] = useState(
    "Loading notifications...",
  );
  const [reminderStatus, setReminderStatus] = useState("Loading reminders...");
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [workflowEvents, setWorkflowEvents] = useState<WorkflowEventView[]>([]);
  const [workflowRules, setWorkflowRules] = useState<WorkflowRuleView[]>([]);
  const [taskStatus, setTaskStatus] = useState("Loading tasks...");
  const [notificationPreferences, setNotificationPreferences] = useState<
    NotificationPreferenceView[]
  >([]);
  const [adminNotificationPreferences, setAdminNotificationPreferences] =
    useState<NotificationPreferenceView[]>([]);
  const [notificationPreferenceStatus, setNotificationPreferenceStatus] =
    useState("Loading notification preferences...");
  const [reviewRequests, setReviewRequests] = useState<ReviewRequestView[]>([]);
  const [supervisorReports, setSupervisorReports] = useState<
    SupervisorReportView[]
  >([]);
  const [supervisorRelationships, setSupervisorRelationships] = useState<
    SupervisorRelationshipView[]
  >([]);
  const [supervisorRelationshipEvents, setSupervisorRelationshipEvents] =
    useState<SupervisorRelationshipEventView[]>([]);
  const [supervisionStatus, setSupervisionStatus] = useState(
    "Loading supervision...",
  );
  const [exportJobs, setExportJobs] = useState<ExportJobView[]>([]);
  const [exportAuditEvents, setExportAuditEvents] = useState<
    ExportAuditEventView[]
  >([]);
  const [exportStatus, setExportStatus] = useState("Loading exports...");
  const [importedCases, setImportedCases] = useState<ImportedCaseView[]>([]);
  const [provenanceRecords, setProvenanceRecords] = useState<
    ProvenanceRecordView[]
  >([]);
  const [mcpInvocations, setMcpInvocations] = useState<McpInvocationView[]>([]);
  const [mcpClients, setMcpClients] = useState<McpClientView[]>([]);
  const [mcpToolDefinitions, setMcpToolDefinitions] = useState<
    McpToolDefinitionView[]
  >([]);
  const [mcpToolPermissions, setMcpToolPermissions] = useState<
    McpToolPermissionView[]
  >([]);
  const [integrationConnections, setIntegrationConnections] = useState<
    IntegrationConnectionView[]
  >([]);
  const [dataSharingAgreements, setDataSharingAgreements] = useState<
    DataSharingAgreementView[]
  >([]);
  const [externalIdentityLinks, setExternalIdentityLinks] = useState<
    ExternalIdentityLinkView[]
  >([]);
  const [integrationServiceAccounts, setIntegrationServiceAccounts] = useState<
    IntegrationServiceAccountView[]
  >([]);
  const [integrationSyncRuns, setIntegrationSyncRuns] = useState<
    IntegrationSyncRunView[]
  >([]);
  const [smartLaunchSessions, setSmartLaunchSessions] = useState<
    SmartLaunchSessionView[]
  >([]);
  const [sourceResourceReferences, setSourceResourceReferences] = useState<
    SourceResourceReferenceView[]
  >([]);
  const [lmsAttendanceImports, setLmsAttendanceImports] = useState<
    LmsAttendanceImportView[]
  >([]);
  const [hrPlacementImports, setHrPlacementImports] = useState<
    HrPlacementImportView[]
  >([]);
  const [hospitalStatus, setHospitalStatus] = useState(
    "Loading hospital transfers...",
  );
  const [mcpManagementStatus, setMcpManagementStatus] = useState(
    "Loading MCP management...",
  );
  const [identityGovernance, setIdentityGovernance] =
    useState<IdentityGovernanceView | null>(null);
  const [identityPermissionAudit, setIdentityPermissionAudit] =
    useState<IdentityPermissionAuditReportView | null>(null);
  const [organisationGovernance, setOrganisationGovernance] =
    useState<OrganisationGovernanceView | null>(null);
  const [identityGovernanceStatus, setIdentityGovernanceStatus] = useState(
    "Loading identity governance...",
  );
  const [organisationGovernanceStatus, setOrganisationGovernanceStatus] =
    useState("Loading organisation governance...");
  const [integrationGovernanceAudit, setIntegrationGovernanceAudit] =
    useState<IntegrationGovernanceAuditView | null>(null);
  const [integrationGovernanceAuditStatus, setIntegrationGovernanceAuditStatus] =
    useState("Loading integration governance audit...");
  const [importedCaseReviewStatus, setImportedCaseReviewStatus] = useState(
    "Loading imported cases...",
  );
  const [integrationStatus, setIntegrationStatus] = useState(
    "Loading hospital integration...",
  );
  const [aiSuggestions, setAiSuggestions] = useState<AiSuggestionView[]>([]);
  const [aiJobs, setAiJobs] = useState<AiJobView[]>([]);
  const [aiModelRuns, setAiModelRuns] = useState<AiModelRunView[]>([]);
  const [aiUsageLedger, setAiUsageLedger] = useState<AiUsageLedgerView[]>([]);
  const [aiEvidenceSummaries, setAiEvidenceSummaries] = useState<
    AiEvidenceSummaryView[]
  >([]);
  const [aiRedactionFindings, setAiRedactionFindings] = useState<
    AiRedactionFindingView[]
  >([]);
  const [aiAuditEvents, setAiAuditEvents] = useState<AiAuditEventView[]>([]);
  const [aiAuditReadEvents, setAiAuditReadEvents] = useState<
    AiAuditReadEventView[]
  >([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEventView[]>([]);
  const [aiStatus, setAiStatus] = useState("Loading AI governance...");
  const [aiPolicyGovernance, setAiPolicyGovernance] =
    useState<AiPolicyGovernanceView | null>(null);
  const [aiPolicyStatus, setAiPolicyStatus] = useState(
    "Loading AI policy governance...",
  );
  const [compliancePassport, setCompliancePassport] =
    useState<CompliancePassportView | null>(null);
  const [complianceStatus, setComplianceStatus] = useState(
    "Loading compliance passport...",
  );
  const [importAdminState, setImportAdminState] =
    useState<ImportAdminStateView | null>(null);
  const [importStatus, setImportStatus] = useState("Loading imports...");
  const [migrationStatus, setMigrationStatus] = useState(
    "Loading migration state...",
  );
  const [retentionStatus, setRetentionStatus] = useState(
    "Loading retention policies...",
  );
  const [archiveJobs, setArchiveJobs] = useState<ArchiveJobView[]>([]);
  const [archiveJobStatus, setArchiveJobStatus] = useState(
    "Loading archive jobs...",
  );
  const [examAdminState, setExamAdminState] =
    useState<ExamAdminStateView | null>(null);
  const [examStatus, setExamStatus] = useState("Loading exam results...");
  const [mandatoryEvidenceState, setMandatoryEvidenceState] =
    useState<MandatoryEvidenceAdminStateView | null>(null);
  const [mandatoryEvidenceStatus, setMandatoryEvidenceStatus] = useState(
    "Loading mandatory evidence...",
  );
  const [trainingTimeState, setTrainingTimeState] =
    useState<TrainingTimeStateView | null>(null);
  const [trainingTimeStatus, setTrainingTimeStatus] = useState(
    "Loading training time...",
  );
  const [arcpReadiness, setArcpReadiness] = useState<ArcpReadinessView | null>(
    null,
  );
  const [arcpReadinessStatus, setArcpReadinessStatus] = useState(
    "Loading ARCP readiness...",
  );
  const [dashboardSnapshots, setDashboardSnapshots] = useState<
    PortfolioDashboardSnapshotView[]
  >([]);
  const [dashboardSnapshotStatus, setDashboardSnapshotStatus] = useState(
    "Loading dashboard snapshots...",
  );
  const [programmeDashboardSnapshots, setProgrammeDashboardSnapshots] =
    useState<ProgrammeDashboardSnapshotView[]>([]);
  const [
    programmeDashboardSnapshotStatus,
    setProgrammeDashboardSnapshotStatus,
  ] = useState("Loading programme snapshots...");
  const [organisationDashboardSnapshots, setOrganisationDashboardSnapshots] =
    useState<OrganisationDashboardSnapshotView[]>([]);
  const [
    organisationDashboardSnapshotStatus,
    setOrganisationDashboardSnapshotStatus,
  ] = useState("Loading organisation snapshots...");
  const coverage = createCoverageSnapshot({
    portfolio,
    curriculumVersionId:
      portfolio.currentCurriculumVersionId ?? "curriculum_2026",
    activities,
  });
  const filteredActivities = activities.filter((activity) =>
    matchesTimelineFilters(activity, timelineFilters),
  );
  const timelineActivityTypes = uniqueSortedValues(
    activities.map((activity) => activity.activityType),
  );
  const timelineStatuses = uniqueSortedValues(
    activities.map((activity) => activity.submissionStatus),
  );
  const timelineVisibilities = uniqueSortedValues(
    activities.map((activity) => activity.visibility),
  );
  const timelineCurriculumNodeIds = uniqueSortedValues(
    activities.flatMap((activity) => activity.curriculumNodeIds),
  );
  const timeline = createPortfolioTimelineView({
    portfolio,
    activities: filteredActivities,
    comments: activityComments,
    revisions: activityRevisions,
    curriculumMappings: activityCurriculumMappings,
    flags: activityFlags,
    links: activityLinks,
    attachments: activityAttachments,
    tags: activityTags,
    safetyChecks: caseLogSafetyChecks,
    pdpItems,
    pdpCurriculumMappings,
    coverage,
  });
  const latestPdpReview = pdpReviews[0];
  const openPdpAction = pdpActions.find((action) => action.status === "open");

  useEffect(() => {
    let cancelled = false;

    async function loadEvidence() {
      try {
        const [
          portfolioBody,
          portfolioSettingsBody,
          portfolioTypesBody,
          activityTemplatesBody,
          activitiesBody,
          coverageSnapshotsBody,
          requirementProgressBody,
          careerHistoryBody,
          folderReviewSetupBody,
          pdpBody,
          pdpSummaryBody,
          runtimeBody,
          worklistsBody,
          assessmentsBody,
          formTemplatesBody,
          assessmentTypesBody,
          msfBody,
          patientFeedbackBody,
          patientFeedbackInvitationsBody,
          arcpEventsBody,
          arcpAssignmentsBody,
          arcpAccessWindowsBody,
          arcpPreparationChecksBody,
          arcpBody,
          arcpOutcomeFormBody,
          arcpPackageBody,
          arcpNotesBody,
          arcpAppealsBody,
          arcpActionItemsBody,
          arcpProfilePromptsBody,
          notificationsBody,
          adminNotificationsBody,
          notificationTemplatesBody,
          tasksBody,
          workflowEventsBody,
          workflowRulesBody,
          notificationPreferencesBody,
          adminNotificationPreferencesBody,
          supervisionBody,
          exportsBody,
          hospitalBody,
          mcpManagementBody,
          identityGovernanceBody,
          identityPermissionAuditBody,
          organisationGovernanceBody,
          integrationGovernanceAuditBody,
          provenanceBody,
          aiBody,
          aiPolicyBody,
          securityEventsBody,
          complianceBody,
          importsBody,
          archiveJobsBody,
          examsBody,
          mandatoryEvidenceBody,
          trainingTimeBody,
          readinessBody,
          dashboardSnapshotsBody,
          programmeDashboardSnapshotsBody,
          organisationDashboardSnapshotsBody,
        ] = (await Promise.all([
          getJson("/api/v1/portfolios/demo"),
          getJson("/api/v1/portfolios/demo/settings"),
          getJson("/api/v1/portfolio-types"),
          getJson("/api/v1/activity-templates"),
          getJson("/api/v1/portfolios/demo/activities"),
          getJson("/api/v1/portfolios/demo/coverage-snapshots"),
          getJson("/api/v1/portfolios/demo/requirement-progress-snapshots"),
          getJson("/api/v1/portfolios/demo/career-history"),
          getJson("/api/v1/portfolios/demo/folder-review-setup"),
          getJson("/api/v1/portfolios/demo/pdp"),
          getJson("/api/v1/portfolios/demo/pdp/review-summary"),
          getJson("/api/v1/runtime-state"),
          getJson("/api/v1/work-queues"),
          getJson("/api/v1/portfolios/demo/assessment-requests"),
          getJson("/api/v1/form-templates"),
          getJson("/api/v1/assessment-types"),
          getJson("/api/v1/portfolios/demo/msf/reports"),
          getJson("/api/v1/portfolios/demo/patient-feedback/reports"),
          getJson("/api/v1/portfolios/demo/patient-feedback/invitations"),
          getJson("/api/v1/arcp/events"),
          getJson("/api/v1/arcp/reviewer-assignments"),
          getJson("/api/v1/arcp/access-windows"),
          getJson("/api/v1/arcp/preparation-checks"),
          getJson("/api/v1/portfolios/demo/arcp/outcomes"),
          getJson("/api/v1/arcp/outcome-form"),
          getJson("/api/v1/arcp/evidence-package"),
          getJson("/api/v1/arcp/reviewer-notes"),
          getJson("/api/v1/arcp/appeals"),
          getJson("/api/v1/arcp/action-items"),
          getJson("/api/v1/arcp/profile-prompts"),
          getJson("/api/v1/notifications"),
          getJson("/api/v1/admin/notifications"),
          getJson("/api/v1/notification-templates"),
          getJson("/api/v1/tasks"),
          getJson("/api/v1/workflow/events"),
          getJson("/api/v1/workflow/rules"),
          getJson("/api/v1/notification-preferences"),
          getJson("/api/v1/admin/notification-preferences"),
          getJson("/api/v1/portfolios/demo/supervision"),
          getJson("/api/v1/exports"),
          getJson("/api/v1/hospital/case-transfers"),
          getJson("/api/v1/mcp/management"),
          getJson("/api/v1/identity/governance"),
          getJson("/api/v1/identity/permission-audit"),
          getJson("/api/v1/organisations/governance"),
          getJson("/api/v1/integrations/governance-audit"),
          getJson("/api/v1/portfolios/demo/provenance"),
          getJson("/api/v1/ai/governance"),
          getJson("/api/v1/ai/policy-governance"),
          getJson("/api/v1/security-events"),
          getJson("/api/v1/portfolios/demo/compliance-passport"),
          getJson("/api/v1/imports"),
          getJson("/api/v1/archive-jobs"),
          getJson("/api/v1/exams"),
          getJson("/api/v1/mandatory-evidence"),
          getJson("/api/v1/training-time"),
          getJson("/api/v1/arcp/readiness"),
          getJson("/api/v1/portfolios/demo/dashboard-snapshots"),
          getJson("/api/v1/programmes/demo/dashboard-snapshots"),
          getJson("/api/v1/organisations/demo/dashboard-snapshots"),
        ])) as [
          { portfolio?: Portfolio },
          { settings?: PortfolioSettings },
          {
            portfolioTypes?: PortfolioType[];
            portfolioTypeVersions?: PortfolioTypeVersion[];
          },
          {
            activityTemplates?: ActivityTemplate[];
            activityTemplateVersions?: ActivityTemplateVersion[];
            activityTemplateVisibilityRules?: ActivityTemplateVisibilityRule[];
          },
          { activities?: Activity[] },
          { coverageSnapshots?: CoverageSnapshotRecord[] },
          {
            requirementSets?: RequirementSet[];
            snapshots?: RequirementProgressSnapshot[];
          },
          { careerEntries?: CareerEntry[] },
          {
            trainingStages?: TrainingStage[];
            portfolioFolders?: PortfolioFolder[];
            reviewPeriods?: ReviewPeriod[];
          },
          {
            items?: PdpItem[];
            curriculumMappings?: PdpCurriculumMapping[];
            actions?: PdpAction[];
            reviews?: PdpReview[];
          },
          { summary?: PdpReviewSummary },
          Partial<RuntimeState>,
          Partial<RoleWorklists>,
          { requests?: AssessmentRequestView[] },
          {
            templates?: FormTemplate[];
            versions?: FormTemplateVersion[];
            sections?: FormSection[];
            fields?: FormField[];
            options?: FormFieldOption[];
            calculationRules?: FormCalculationRule[];
          },
          {
            types?: AssessmentType[];
            versions?: AssessmentTypeVersion[];
          },
          { reports?: MsfReportView[] },
          { reports?: MsfReportView[] },
          { nominations?: PatientFeedbackInviteView[] },
          { events?: ArcpEventView[] },
          { assignments?: ArcpReviewerAssignmentView[] },
          { windows?: ArcpAccessWindowView[] },
          { checks?: ArcpPreparationCheckView[] },
          { outcomes?: ArcpOutcomeView[] },
          { outcomeForm?: ArcpOutcomeFormView | null },
          { package?: ArcpEvidencePackageView | null },
          { notes?: ArcpReviewerNoteView[] },
          { appeals?: ArcpAppealView[] },
          { actionItems?: ArcpActionItemView[] },
          { prompts?: ArcpActionItemView[] },
          { notifications?: NotificationView[] },
          { notifications?: NotificationView[] },
          { templates?: NotificationTemplateView[] },
          { tasks?: TaskView[] },
          { events?: WorkflowEventView[] },
          { rules?: WorkflowRuleView[] },
          { preferences?: NotificationPreferenceView[] },
          { preferences?: NotificationPreferenceView[] },
          {
            reviewRequests?: ReviewRequestView[];
            reports?: SupervisorReportView[];
            supervisorRelationships?: SupervisorRelationshipView[];
            supervisorRelationshipEvents?: SupervisorRelationshipEventView[];
          },
          {
            jobs?: ExportJobView[];
            auditEvents?: ExportAuditEventView[];
          },
          {
            importedCases?: ImportedCaseView[];
            mcpInvocations?: McpInvocationView[];
            integrationConnections?: IntegrationConnectionView[];
            dataSharingAgreements?: DataSharingAgreementView[];
            externalIdentityLinks?: ExternalIdentityLinkView[];
            serviceAccounts?: IntegrationServiceAccountView[];
            syncRuns?: IntegrationSyncRunView[];
            smartLaunchSessions?: SmartLaunchSessionView[];
            sourceResourceReferences?: SourceResourceReferenceView[];
            lmsAttendanceImports?: LmsAttendanceImportView[];
            hrPlacementImports?: HrPlacementImportView[];
          },
          {
            clients?: McpClientView[];
            tools?: McpToolDefinitionView[];
            permissions?: McpToolPermissionView[];
          },
          IdentityGovernanceView,
          IdentityPermissionAuditReportView,
          OrganisationGovernanceView,
          IntegrationGovernanceAuditView,
          { records?: ProvenanceRecordView[] },
          {
            suggestions?: AiSuggestionView[];
            jobs?: AiJobView[];
            modelRuns?: AiModelRunView[];
            usageLedger?: AiUsageLedgerView[];
            evidenceSummaries?: AiEvidenceSummaryView[];
            redactionFindings?: AiRedactionFindingView[];
            auditEvents?: AiAuditEventView[];
            auditReadEvents?: AiAuditReadEventView[];
          },
          AiPolicyGovernanceView,
          { securityEvents?: SecurityEventView[] },
          { passport?: CompliancePassportView },
          ImportAdminStateView,
          { jobs?: ArchiveJobView[] },
          ExamAdminStateView,
          MandatoryEvidenceAdminStateView,
          TrainingTimeStateView,
          { readiness?: ArcpReadinessView },
          { snapshots?: PortfolioDashboardSnapshotView[] },
          { snapshots?: ProgrammeDashboardSnapshotView[] },
          { snapshots?: OrganisationDashboardSnapshotView[] },
        ];
        if (cancelled) return;
        const loadedActivities = activitiesBody.activities ?? [];
        const loadedActivityComments =
          await fetchActivityComments(loadedActivities);
        const loadedActivityRevisions =
          await fetchActivityRevisions(loadedActivities);
        const loadedActivityCurriculumMappings =
          await fetchActivityCurriculumMappings(loadedActivities);
        const loadedActivityFlags = await fetchActivityFlags(loadedActivities);
        const loadedActivityLinks = await fetchActivityLinks(loadedActivities);
        const loadedActivityAttachments =
          await fetchActivityAttachments(loadedActivities);
        const loadedActivityTags = (await getJson(
          "/api/v1/portfolios/demo/tags",
        )) as { tags?: ActivityTag[] };
        const loadedCaseLogSafetyChecks = (await getJson(
          "/api/v1/portfolios/demo/case-log-safety-checks",
        )) as { checks?: CaseLogSafetyCheck[] };
        const loadedFormCurriculumMappings =
          await fetchFormCurriculumMappings(assessmentsBody.requests ?? []);
        if (cancelled) return;
        if (portfolioBody.portfolio) setPortfolio(portfolioBody.portfolio);
        setPortfolioSettings(portfolioSettingsBody.settings ?? null);
        setPortfolioTypes(portfolioTypesBody.portfolioTypes ?? []);
        setPortfolioTypeVersions(
          portfolioTypesBody.portfolioTypeVersions ?? [],
        );
        setActivityTemplates(activityTemplatesBody.activityTemplates ?? []);
        setActivityTemplateVersions(
          activityTemplatesBody.activityTemplateVersions ?? [],
        );
        setActivityTemplateVisibilityRules(
          activityTemplatesBody.activityTemplateVisibilityRules ?? [],
        );
        setActivities(loadedActivities);
        setCoverageSnapshots(coverageSnapshotsBody.coverageSnapshots ?? []);
        setCoverageSnapshotStatus("Coverage snapshots loaded");
        setRequirementSets(requirementProgressBody.requirementSets ?? []);
        setRequirementProgressSnapshots(requirementProgressBody.snapshots ?? []);
        setRequirementProgressStatus("Requirement progress loaded");
        setCareerEntries(careerHistoryBody.careerEntries ?? []);
        setTrainingStages(folderReviewSetupBody.trainingStages ?? []);
        setPortfolioFolders(folderReviewSetupBody.portfolioFolders ?? []);
        setReviewPeriods(folderReviewSetupBody.reviewPeriods ?? []);
        setActivityAttachments(loadedActivityAttachments);
        setActivityComments(loadedActivityComments);
        setActivityRevisions(loadedActivityRevisions);
        setActivityCurriculumMappings(loadedActivityCurriculumMappings);
        setActivityFlags(loadedActivityFlags);
        setActivityLinks(loadedActivityLinks);
        setActivityTags(loadedActivityTags.tags ?? []);
        setCaseLogSafetyChecks(loadedCaseLogSafetyChecks.checks ?? []);
        setPdpItems(pdpBody.items ?? []);
        setPdpCurriculumMappings(pdpBody.curriculumMappings ?? []);
        setPdpActions(pdpBody.actions ?? []);
        setPdpReviews(pdpBody.reviews ?? []);
        setPdpReviewSummary(pdpSummaryBody.summary ?? null);
        setRuntimeState({ ...emptyRuntimeState, ...runtimeBody });
        setWorklists({ ...emptyRoleWorklists, ...worklistsBody });
        setAssessmentRequests(assessmentsBody.requests ?? []);
        setFormCurriculumMappings(loadedFormCurriculumMappings);
        setFormTemplates(formTemplatesBody.templates ?? []);
        setFormTemplateVersions(formTemplatesBody.versions ?? []);
        setFormSections(formTemplatesBody.sections ?? []);
        setFormFields(formTemplatesBody.fields ?? []);
        setFormFieldOptions(formTemplatesBody.options ?? []);
        setFormCalculationRules(formTemplatesBody.calculationRules ?? []);
        setAssessmentTypes(assessmentTypesBody.types ?? []);
        setAssessmentTypeVersions(assessmentTypesBody.versions ?? []);
        setMsfReports(msfBody.reports ?? []);
        setPatientFeedbackReports(patientFeedbackBody.reports ?? []);
        setPatientFeedbackInvites(
          patientFeedbackInvitationsBody.nominations ?? [],
        );
        setArcpEvents(arcpEventsBody.events ?? []);
        setArcpReviewerAssignments(arcpAssignmentsBody.assignments ?? []);
        setArcpAccessWindows(arcpAccessWindowsBody.windows ?? []);
        setArcpPreparationChecks(arcpPreparationChecksBody.checks ?? []);
        setArcpOutcomes(arcpBody.outcomes ?? []);
        setArcpOutcomeForm(arcpOutcomeFormBody.outcomeForm ?? null);
        setArcpEvidencePackage(arcpPackageBody.package ?? null);
        setArcpReviewerNotes(arcpNotesBody.notes ?? []);
        setArcpAppeals(arcpAppealsBody.appeals ?? []);
        setArcpActionItems(arcpActionItemsBody.actionItems ?? []);
        setArcpProfilePrompts(arcpProfilePromptsBody.prompts ?? []);
        setNotifications(notificationsBody.notifications ?? []);
        setAdminNotifications(adminNotificationsBody.notifications ?? []);
        setNotificationTemplates(notificationTemplatesBody.templates ?? []);
        setTasks(tasksBody.tasks ?? []);
        setWorkflowEvents(workflowEventsBody.events ?? []);
        setWorkflowRules(workflowRulesBody.rules ?? []);
        setNotificationPreferences(
          notificationPreferencesBody.preferences ?? [],
        );
        setAdminNotificationPreferences(
          adminNotificationPreferencesBody.preferences ?? [],
        );
        setReviewRequests(supervisionBody.reviewRequests ?? []);
        setSupervisorReports(supervisionBody.reports ?? []);
        setSupervisorRelationships(
          supervisionBody.supervisorRelationships ?? [],
        );
        setSupervisorRelationshipEvents(
          supervisionBody.supervisorRelationshipEvents ?? [],
        );
        setExportJobs(exportsBody.jobs ?? []);
        setExportAuditEvents(exportsBody.auditEvents ?? []);
        setImportedCases(hospitalBody.importedCases ?? []);
        setProvenanceRecords(provenanceBody.records ?? []);
        setMcpInvocations(hospitalBody.mcpInvocations ?? []);
        setMcpClients(mcpManagementBody.clients ?? []);
        setMcpToolDefinitions(mcpManagementBody.tools ?? []);
        setMcpToolPermissions(mcpManagementBody.permissions ?? []);
        setIdentityGovernance(identityGovernanceBody);
        setIdentityPermissionAudit(identityPermissionAuditBody);
        setOrganisationGovernance(organisationGovernanceBody);
        setIntegrationGovernanceAudit(integrationGovernanceAuditBody);
        setIntegrationConnections(hospitalBody.integrationConnections ?? []);
        setDataSharingAgreements(hospitalBody.dataSharingAgreements ?? []);
        setExternalIdentityLinks(hospitalBody.externalIdentityLinks ?? []);
        setIntegrationServiceAccounts(hospitalBody.serviceAccounts ?? []);
        setIntegrationSyncRuns(hospitalBody.syncRuns ?? []);
        setSmartLaunchSessions(hospitalBody.smartLaunchSessions ?? []);
        setSourceResourceReferences(
          hospitalBody.sourceResourceReferences ?? [],
        );
        setLmsAttendanceImports(hospitalBody.lmsAttendanceImports ?? []);
        setHrPlacementImports(hospitalBody.hrPlacementImports ?? []);
        setAiSuggestions(aiBody.suggestions ?? []);
        setAiJobs(aiBody.jobs ?? []);
        setAiModelRuns(aiBody.modelRuns ?? []);
        setAiUsageLedger(aiBody.usageLedger ?? []);
        setAiEvidenceSummaries(aiBody.evidenceSummaries ?? []);
        setAiRedactionFindings(aiBody.redactionFindings ?? []);
        setAiAuditEvents(aiBody.auditEvents ?? []);
        setAiAuditReadEvents(aiBody.auditReadEvents ?? []);
        setAiPolicyGovernance(aiPolicyBody);
        setSecurityEvents(securityEventsBody.securityEvents ?? []);
        setCompliancePassport(complianceBody.passport ?? null);
        setImportAdminState(importsBody);
        setArchiveJobs(archiveJobsBody.jobs ?? []);
        setExamAdminState(examsBody);
        setMandatoryEvidenceState(mandatoryEvidenceBody);
        setTrainingTimeState(trainingTimeBody);
        setArcpReadiness(readinessBody.readiness ?? null);
        setDashboardSnapshots(dashboardSnapshotsBody.snapshots ?? []);
        setProgrammeDashboardSnapshots(
          programmeDashboardSnapshotsBody.snapshots ?? [],
        );
        setOrganisationDashboardSnapshots(
          organisationDashboardSnapshotsBody.snapshots ?? [],
        );
        setFormBuilderStatus("Form builder API ready");
        setAssessmentStatus("Assessments API ready");
        setMsfStatus("MSF API ready");
        setPatientFeedbackStatus("Patient feedback API ready");
        setArcpScheduleStatus("ARCP events API ready");
        setArcpAssignmentStatus("ARCP reviewer assignments API ready");
        setArcpAccessWindowStatus("ARCP access windows API ready");
        setArcpPreparationStatus("ARCP preparation checks API ready");
        setArcpStatus("ARCP API ready");
        setArcpOutcomeFormStatus("ARCP outcome form API ready");
        setArcpPackageStatus("ARCP evidence package API ready");
        setArcpNotesStatus("ARCP reviewer notes API ready");
        setArcpAppealStatus("ARCP appeals API ready");
        setArcpActionItemStatus("ARCP action items API ready");
        setArcpProfilePromptStatus("ARCP profile prompts API ready");
        setNotificationStatus("Notifications API ready");
        setAdminNotificationStatus("Admin notifications API ready");
        setNotificationTemplateStatus("Notification templates API ready");
        setReminderStatus("Reminders API ready");
        setTaskStatus("Tasks API ready");
        setNotificationPreferenceStatus("Notification preferences API ready");
        setSupervisionStatus("Supervision API ready");
        setExportStatus("Exports API ready");
        setHospitalStatus("Hospital API ready");
        setMcpManagementStatus("MCP management API ready");
        setIdentityGovernanceStatus("Identity governance API ready");
        setOrganisationGovernanceStatus("Organisation governance API ready");
        setIntegrationGovernanceAuditStatus(
          "Integration governance audit API ready",
        );
        setImportedCaseReviewStatus("Imported cases API ready");
        setAiStatus("AI governance API ready");
        setAiPolicyStatus("AI policy API ready");
        setComplianceStatus("Compliance API ready");
        setImportStatus("Imports API ready");
        setMigrationStatus("Migration API ready");
        setRetentionStatus("Retention API ready");
        setArchiveJobStatus("Archive jobs API ready");
        setExamStatus("Exam results API ready");
        setMandatoryEvidenceStatus("Mandatory evidence API ready");
        setTrainingTimeStatus("Training time API ready");
        setArcpReadinessStatus("ARCP readiness API ready");
        setDashboardSnapshotStatus("Dashboard snapshots API ready");
        setProgrammeDashboardSnapshotStatus("Programme snapshots API ready");
        setOrganisationDashboardSnapshotStatus(
          "Organisation snapshots API ready",
        );
        setEvidenceStatus("Evidence API ready");
        setPdpStatus("PDP API ready");
      } catch (error) {
        if (!cancelled) {
          setEvidenceStatus(
            error instanceof Error ? error.message : "Evidence API unavailable",
          );
        }
      }
    }

    void loadEvidence();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!path.includes("/app/integrations/governance-audit")) return;
    let cancelled = false;

    async function loadIntegrationGovernanceAudit() {
      try {
        setIntegrationGovernanceAuditStatus(
          "Refreshing integration governance audit...",
        );
        const audit = await refreshIntegrationGovernanceAudit();
        if (cancelled) return;
        setIntegrationGovernanceAudit(audit);
        setIntegrationGovernanceAuditStatus(
          "Integration governance audit API ready",
        );
      } catch (error) {
        if (!cancelled) {
          setIntegrationGovernanceAuditStatus(
            error instanceof Error
              ? error.message
              : "Integration governance audit API unavailable",
          );
        }
      }
    }

    void loadIntegrationGovernanceAudit();

    return () => {
      cancelled = true;
    };
  }, [path]);

  function navigate(nextPath: string) {
    window.history.pushState(null, "", nextPath);
    setPath(nextPath);
  }

  async function submitEvidence() {
    setEvidenceStatus("Saving evidence...");

    try {
      const body = (await postJson("/api/v1/portfolios/demo/activities", {
        title: title.trim(),
        summary: summary.trim(),
        activityType,
        visibility: activityVisibility,
        occurredOn: activityContextDate,
        sourceType: "manual",
        context: {
          date: activityContextDate,
          detail: activityContextDetail.trim(),
        },
        caseLog:
          activityType === "case_log"
            ? {
                caseDatePrecision: caseLogDatePrecision,
                specialty: caseLogSpecialty.trim(),
                patientAgeBand: caseLogPatientAgeBand.trim(),
                diagnosisCategory: caseLogDiagnosisCategory.trim(),
                procedureCategory: caseLogProcedureCategory.trim(),
                traineeRole: caseLogTraineeRole,
                deidentifiedConfirmed: caseLogDeidentifiedConfirmed,
              }
            : undefined,
        curriculumNodeId: "hlo1",
      })) as { activity?: Activity };
      if (!body.activity)
        throw new Error("Evidence API response was incomplete.");

      setActivities((current) => [body.activity!, ...current]);
      if (pdpItems[0]) {
        await postJson(
          `/api/v1/portfolios/demo/pdp/${pdpItems[0].id}/link-activity`,
          {
            activityId: body.activity.id,
            linkReason: "Submitted evidence for current PDP objective",
            linkedByUserId: "trainee_1",
          },
        );
        await refreshPdpItems(
          setPdpItems,
          setPdpCurriculumMappings,
          setPdpActions,
          setPdpReviews,
          setPdpReviewSummary,
        );
      }
      await refreshRoleData(setRuntimeState, setWorklists);
      setEvidenceStatus("Evidence saved through API");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error ? error.message : "Evidence save failed",
      );
    }
  }

  async function createCareerTrainingPostFromPage() {
    setEvidenceStatus("Creating career training post...");
    await postJson("/api/v1/portfolios/demo/career-history/training-post");
    await refreshCareerEntries(setCareerEntries);
    await refreshOrganisationGovernance(setOrganisationGovernance);
    setEvidenceStatus("Career training post created");
  }

  async function createLiaisonFolderReviewSetupFromPage() {
    setEvidenceStatus("Creating liaison folder review setup...");
    await postJson(
      "/api/v1/portfolios/demo/folder-review-setup/liaison-placement",
    );
    await refreshFolderReviewSetup(
      setTrainingStages,
      setPortfolioFolders,
      setReviewPeriods,
    );
    setEvidenceStatus("Liaison folder review setup created");
  }

  async function enableStrictPortfolioSettingsFromPage() {
    setEvidenceStatus("Updating portfolio settings...");
    await postJson("/api/v1/portfolios/demo/settings/strict-submission");
    await refreshPortfolioSettings(setPortfolioSettings);
    setEvidenceStatus("Strict portfolio settings enabled");
  }

  async function createPortfolioTypeReviewLayoutFromPage() {
    setEvidenceStatus("Publishing portfolio type review layout...");
    await postJson("/api/v1/portfolio-types/psychiatry-trainee-review-layout");
    await refreshPortfolioTypes(setPortfolioTypes, setPortfolioTypeVersions);
    setEvidenceStatus("Portfolio type review layout published");
  }

  async function createStructuredReflectionTemplateFromPage() {
    setEvidenceStatus("Publishing structured reflection template...");
    await postJson("/api/v1/activity-templates/structured-reflection");
    await refreshActivityTemplates(
      setActivityTemplates,
      setActivityTemplateVersions,
      setActivityTemplateVisibilityRules,
    );
    setEvidenceStatus("Structured reflection template published");
  }

  async function addActivityComment(activityId: string) {
    setEvidenceStatus("Saving activity comment...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/comments`,
        {
          commentText: activityCommentText.trim(),
          visibility: "supervisor_visible",
        },
      )) as { comment?: ActivityComment };
      if (!body.comment)
        throw new Error("Activity comment API response was incomplete.");

      setActivityComments((current) => [body.comment!, ...current]);
      setActivityCommentText("");
      setEvidenceStatus("Activity comment saved");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error ? error.message : "Activity comment save failed",
      );
    }
  }

  async function recordActivityAdminCorrection(activityId: string) {
    setEvidenceStatus("Recording activity correction...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/admin-correction`,
        {
          summary: "Admin corrected de-identified case note.",
          bodyPatch: { adminCorrectionReviewed: true },
          changeReason: "Runtime smoke admin correction",
        },
      )) as { activity?: Activity; revision?: ActivityRevision };
      if (!body.activity || !body.revision) {
        throw new Error("Activity correction API response was incomplete.");
      }

      setActivities((current) =>
        current.map((activity) =>
          activity.id === body.activity!.id ? body.activity! : activity,
        ),
      );
      setActivityRevisions((current) => [
        body.revision!,
        ...current.filter(
          (revision) =>
            revision.activityId !== body.revision!.activityId ||
            revision.revisionNumber !== body.revision!.revisionNumber,
        ),
      ]);
      setEvidenceStatus("Activity correction recorded");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error
          ? error.message
          : "Activity correction save failed",
      );
    }
  }

  async function addActivityCurriculumMapping(activityId: string) {
    setEvidenceStatus("Saving curriculum mapping...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/curriculum-mappings`,
        {
          curriculumNodeId: "hlo2",
          curriculumVersionId: "curriculum_2026",
          mappingSource: "supervisor",
          confidence: 95,
          status: "verified",
          notes: "Runtime verified mapping.",
        },
      )) as { activity?: Activity; mapping?: ActivityCurriculumMapping };
      if (!body.activity || !body.mapping) {
        throw new Error("Curriculum mapping API response was incomplete.");
      }

      setActivities((current) =>
        current.map((activity) =>
          activity.id === body.activity!.id ? body.activity! : activity,
        ),
      );
      setActivityCurriculumMappings((current) => [
        body.mapping!,
        ...current.filter(
          (mapping) =>
            mapping.activityId !== body.mapping!.activityId ||
            mapping.curriculumNodeId !== body.mapping!.curriculumNodeId,
        ),
      ]);
      setEvidenceStatus("Curriculum mapping saved");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error
          ? error.message
          : "Curriculum mapping save failed",
      );
    }
  }

  async function generateCoverageSnapshot() {
    setCoverageSnapshotStatus("Generating coverage snapshot...");

    try {
      const body = (await postJson(
        "/api/v1/portfolios/demo/coverage-snapshots",
        {
          curriculumVersionId:
            portfolio.currentCurriculumVersionId ?? "curriculum_2026",
          generatedBy: "rule_engine",
          metadata: { source: "curriculum_coverage_page" },
        },
      )) as { coverageSnapshot?: CoverageSnapshotRecord };
      if (!body.coverageSnapshot) {
        throw new Error("Coverage snapshot API response was incomplete.");
      }

      setCoverageSnapshots((current) => [
        body.coverageSnapshot!,
        ...current.filter((snapshot) => snapshot.id !== body.coverageSnapshot!.id),
      ]);
      setCoverageSnapshotStatus("Coverage snapshot generated");
    } catch (error) {
      setCoverageSnapshotStatus(
        error instanceof Error
          ? error.message
          : "Coverage snapshot generation failed",
      );
    }
  }

  async function generateRequirementProgressSnapshot() {
    setRequirementProgressStatus("Generating requirement progress snapshot...");

    try {
      const body = (await postJson(
        "/api/v1/portfolios/demo/requirement-progress-snapshots",
        {
          requirementSetId: requirementSets[0]?.id,
          metadata: { source: "curriculum_coverage_page" },
        },
      )) as { snapshot?: RequirementProgressSnapshot };
      if (!body.snapshot) {
        throw new Error("Requirement progress API response was incomplete.");
      }

      setRequirementProgressSnapshots((current) => [
        body.snapshot!,
        ...current.filter((snapshot) => snapshot.id !== body.snapshot!.id),
      ]);
      setRequirementProgressStatus("Requirement progress snapshot generated");
    } catch (error) {
      setRequirementProgressStatus(
        error instanceof Error
          ? error.message
          : "Requirement progress snapshot generation failed",
      );
    }
  }

  async function addActivityFlag(activityId: string) {
    setEvidenceStatus("Saving activity flag...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/flags`,
        {
          flagType: activityFlagType.trim(),
          severity: "warning",
          sourceType: "user",
        },
      )) as { flag?: ActivityFlag };
      if (!body.flag)
        throw new Error("Activity flag API response was incomplete.");

      setActivityFlags((current) => [body.flag!, ...current]);
      setActivityFlagType("");
      setEvidenceStatus("Activity flag saved");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error ? error.message : "Activity flag save failed",
      );
    }
  }

  async function addActivityLink(activityId: string) {
    const targetActivity = activities.find(
      (activity) => activity.id !== activityId,
    );
    if (!targetActivity) {
      setEvidenceStatus("Create another activity before linking evidence.");
      return;
    }

    setEvidenceStatus("Saving activity link...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/links`,
        {
          targetActivityId: targetActivity.id,
          linkType: activityLinkType,
        },
      )) as { link?: ActivityLink };
      if (!body.link)
        throw new Error("Activity link API response was incomplete.");

      setActivityLinks((current) => [body.link!, ...current]);
      setEvidenceStatus("Activity link saved");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error ? error.message : "Activity link save failed",
      );
    }
  }

  async function createActivityFollowUp(activityId: string) {
    setEvidenceStatus("Creating follow-up activity...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/follow-ups`,
        {
          title: "Follow-up reflection",
          summary: "Reflect on the agreed next steps.",
          activityType: "reflection",
          visibility: "reviewer_visible",
          curriculumNodeId: "hlo1",
        },
      )) as { activity?: Activity; link?: ActivityLink };
      if (!body.activity || !body.link)
        throw new Error("Follow-up activity API response was incomplete.");

      setActivities((current) => [body.activity!, ...current]);
      setActivityLinks((current) => [body.link!, ...current]);
      setEvidenceStatus("Follow-up activity created");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error
          ? error.message
          : "Follow-up activity create failed",
      );
    }
  }

  async function attestCaseLog(activityId: string) {
    setEvidenceStatus("Attesting case log...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/supervisor-attestation`,
        {
          attestedByUserId: "supervisor_1",
          note: "Case authenticity attested without patient identifiers.",
        },
      )) as { check?: CaseLogSafetyCheck };
      if (!body.check)
        throw new Error("Case log attestation API response was incomplete.");

      setCaseLogSafetyChecks((current) => [body.check!, ...current]);
      setEvidenceStatus("Case log attested");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error ? error.message : "Case log attestation failed",
      );
    }
  }

  async function addActivityTag(activityId: string) {
    setEvidenceStatus("Saving activity tag...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/tags`,
        {
          tagName: activityTagName,
          tagType: "personal",
          colourKey: "blue",
        },
      )) as { activity?: Activity; tag?: ActivityTag };
      if (!body.activity)
        throw new Error("Activity tag API response was incomplete.");

      setActivities((current) =>
        current.map((activity) =>
          activity.id === body.activity!.id ? body.activity! : activity,
        ),
      );
      if (body.tag) {
        setActivityTags((current) =>
          current.some((tag) => tag.id === body.tag!.id)
            ? current
            : [...current, body.tag!],
        );
      }
      setActivityTagName("");
      setEvidenceStatus("Activity tag saved");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error ? error.message : "Activity tag save failed",
      );
    }
  }

  async function addActivityAttachment(activityId: string) {
    setEvidenceStatus("Saving activity attachment...");

    try {
      const path = `/api/v1/portfolios/demo/activities/${activityId}/attachments`;
      const body = (
        activityAttachmentFile
          ? await postFormData(path, activityAttachmentFormData())
          : await postJson(path, {
              originalFilename: activityAttachmentFilename.trim(),
              mimeType: "application/pdf",
              sizeBytes: 2048,
              sha256Hash: `runtime-${activityId}`,
              attachmentType: "upload",
              caption: "Timeline attachment metadata",
              storageProvider: activityAttachmentStorageProvider,
              storageBucket:
                activityAttachmentStorageBucket.trim() || undefined,
              contentText: activityAttachmentContent,
            })
      ) as { attachment?: ActivityAttachment };
      if (!body.attachment)
        throw new Error("Activity attachment API response was incomplete.");

      setActivityAttachmentFilename("");
      setActivityAttachmentContent("");
      setActivityAttachmentFile(null);
      setActivityAttachmentStorageProvider("runtime");
      setActivityAttachmentStorageBucket("");
      setActivityAttachments((current) => [body.attachment!, ...current]);
      setActivities((current) =>
        current.map((activity) =>
          activity.id === activityId
            ? {
                ...activity,
                fileIds: [
                  ...new Set([...activity.fileIds, body.attachment!.fileId]),
                ],
              }
            : activity,
        ),
      );
      setEvidenceStatus("Activity attachment saved");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error
          ? error.message
          : "Activity attachment save failed",
      );
    }
  }

  function activityAttachmentFormData() {
    const formData = new FormData();
    if (activityAttachmentFile) formData.append("file", activityAttachmentFile);
    formData.append(
      "originalFilename",
      activityAttachmentFilename.trim() ||
        activityAttachmentFile?.name ||
        "attachment.bin",
    );
    formData.append(
      "mimeType",
      activityAttachmentFile?.type || "application/octet-stream",
    );
    formData.append("attachmentType", "upload");
    formData.append("caption", "Timeline attachment metadata");
    formData.append("storageProvider", activityAttachmentStorageProvider);
    if (activityAttachmentStorageBucket.trim()) {
      formData.append("storageBucket", activityAttachmentStorageBucket.trim());
    }
    return formData;
  }

  async function uploadBlsCertificate() {
    setEvidenceStatus("Uploading BLS certificate...");

    try {
      const path = "/api/v1/portfolios/demo/certificates/upload";
      const body = (
        activityAttachmentFile
          ? await postFormData(path, certificateUploadFormData())
          : await postJson(path, {
              originalFilename:
                activityAttachmentFilename.trim() || "bls-certificate.pdf",
              mimeType: "application/pdf",
              attachmentType: "certificate",
              certificateName: "Basic Life Support",
              provider: "NHS Resuscitation Council",
              issuedOn: "2026-01-15",
              expiresOn: "2027-01-15",
              storageProvider: activityAttachmentStorageProvider,
              storageBucket:
                activityAttachmentStorageBucket.trim() || undefined,
              contentText: activityAttachmentContent,
            })
      ) as {
        activity?: Activity;
        attachment?: ActivityAttachment;
      };
      if (!body.activity || !body.attachment)
        throw new Error("Certificate upload response was incomplete.");

      setActivityAttachmentFilename("");
      setActivityAttachmentContent("");
      setActivityAttachmentFile(null);
      setActivityAttachmentStorageProvider("runtime");
      setActivityAttachmentStorageBucket("");
      setActivities((current) => [body.activity!, ...current]);
      setActivityAttachments((current) => [body.attachment!, ...current]);
      await refreshMandatoryEvidenceAdminState(setMandatoryEvidenceState);
      await refreshCompliancePassport(setCompliancePassport);
      await refreshArcpReadiness(setArcpReadiness);
      setEvidenceStatus("BLS certificate uploaded");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error
          ? error.message
          : "BLS certificate upload failed",
      );
    }
  }

  function certificateUploadFormData() {
    const formData = activityAttachmentFormData();
    formData.set("attachmentType", "certificate");
    formData.set("certificateName", "Basic Life Support");
    formData.set("provider", "NHS Resuscitation Council");
    formData.set("issuedOn", "2026-01-15");
    formData.set("expiresOn", "2027-01-15");
    return formData;
  }

  async function scanLatestActivityAttachment(
    activityId: string,
    attachmentId?: string,
  ) {
    if (!attachmentId) return;

    setEvidenceStatus("Scanning activity attachment...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/attachments/${attachmentId}/virus-scan`,
        {},
      )) as { attachment?: ActivityAttachment };
      if (!body.attachment)
        throw new Error("Activity attachment scan response was incomplete.");

      setActivityAttachments((current) =>
        current.map((attachment) =>
          attachment.id === body.attachment!.id ? body.attachment! : attachment,
        ),
      );
      setEvidenceStatus(
        `Activity attachment scan ${body.attachment.virusScanStatus}`,
      );
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error
          ? error.message
          : "Activity attachment scan failed",
      );
    }
  }

  async function approveLatestActivityAttachmentRedaction(
    activityId: string,
    attachmentId?: string,
  ) {
    if (!attachmentId) return;

    setEvidenceStatus("Reviewing activity attachment redaction...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/attachments/${attachmentId}/redaction-review`,
        { redactionStatus: "human_approved" },
      )) as { attachment?: ActivityAttachment };
      if (!body.attachment)
        throw new Error(
          "Activity attachment redaction response was incomplete.",
        );

      setActivityAttachments((current) =>
        current.map((attachment) =>
          attachment.id === body.attachment!.id ? body.attachment! : attachment,
        ),
      );
      setEvidenceStatus(
        `Activity attachment redaction ${body.attachment.redactionStatus}`,
      );
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error
          ? error.message
          : "Activity attachment redaction review failed",
      );
    }
  }

  async function issueLatestActivityAttachmentSignedUrl(
    activityId: string,
    attachmentId?: string,
  ) {
    if (!attachmentId) return;

    setEvidenceStatus("Issuing signed attachment URL...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/activities/${activityId}/attachments/${attachmentId}/signed-download-url`,
        {},
      )) as { signedUrl?: string };
      if (!body.signedUrl)
        throw new Error("Signed attachment URL response was incomplete.");

      setActivitySignedDownloadUrls((current) => ({
        ...current,
        [attachmentId]: body.signedUrl!,
      }));
      setEvidenceStatus("Signed attachment URL ready");
    } catch (error) {
      setEvidenceStatus(
        error instanceof Error ? error.message : "Signed attachment URL failed",
      );
    }
  }

  async function createPdpGoalFromPage() {
    setPdpStatus("Creating PDP goal...");
    await postJson("/api/v1/portfolios/demo/pdp", {
      title: "Follow-up reflection",
      learningNeed: "Improve formulation and risk assessment structure",
      objective: "Write a focused reflection after supervision",
      actionPlan: "Discuss one complex assessment with supervisor and upload evidence.",
      successCriteria:
        "Supervisor confirms formulation and risk documentation are structured and complete.",
      targetDate: "2027-03-31",
      priority: "high",
      placementId: "10000000-0000-0000-0000-00000000012e",
      reviewPeriodId: "10000000-0000-0000-0000-000000000133",
      curriculumNodeIds: ["hlo1"],
    });
    await refreshPdpItems(
      setPdpItems,
      setPdpCurriculumMappings,
      setPdpActions,
      setPdpReviews,
      setPdpReviewSummary,
    );
    setPdpStatus("PDP goal created");
  }

  async function addPdpCurriculumMappingFromPage() {
    const item = pdpItems[0];
    if (!item) {
      setPdpStatus("No PDP goal to map");
      return;
    }

    setPdpStatus("Saving PDP curriculum mapping...");
    await postJson(
      `/api/v1/portfolios/demo/pdp/${item.id}/curriculum-mappings`,
      {
        curriculumNodeId: "hlo2",
        status: "verified",
      },
    );
    await refreshPdpItems(
      setPdpItems,
      setPdpCurriculumMappings,
      setPdpActions,
      setPdpReviews,
      setPdpReviewSummary,
    );
    setPdpStatus("PDP curriculum mapping saved");
  }

  async function startPdpGoalFromPage() {
    const item = pdpItems.find((current) => current.status === "planned");
    if (!item) {
      setPdpStatus("No planned PDP goal to start");
      return;
    }

    setPdpStatus("Starting PDP goal...");
    await patchJson(`/api/v1/portfolios/demo/pdp/${item.id}/status`, {
      status: "in_progress",
    });
    await refreshPdpItems(
      setPdpItems,
      setPdpCurriculumMappings,
      setPdpActions,
      setPdpReviews,
      setPdpReviewSummary,
    );
    setPdpStatus("PDP goal started");
  }

  async function reviewPdpGoalFromPage() {
    setPdpStatus("Reviewing PDP goal...");
    await postJson("/api/v1/portfolios/demo/pdp/reviews", {
      comment: "Supervisor reviewed current PDP progress",
      outcome: "continue",
    });
    await refreshPdpItems(
      setPdpItems,
      setPdpCurriculumMappings,
      setPdpActions,
      setPdpReviews,
      setPdpReviewSummary,
    );
    setPdpStatus("PDP review saved");
  }

  async function createPdpActionFromPage() {
    setPdpStatus("Creating PDP action...");
    await postJson("/api/v1/portfolios/demo/pdp/actions", {
      title: "Book supervision follow-up",
      description: "Agree next PDP evidence with supervisor",
      dueDate: "2027-04-15",
      assignedToUserId: "trainee_1",
    });
    await refreshPdpItems(
      setPdpItems,
      setPdpCurriculumMappings,
      setPdpActions,
      setPdpReviews,
      setPdpReviewSummary,
    );
    setPdpStatus("PDP action created");
  }

  async function completePdpActionFromPage() {
    if (!openPdpAction) {
      setPdpStatus("No open PDP action to complete");
      return;
    }

    setPdpStatus("Completing PDP action...");
    await patchJson(
      `/api/v1/portfolios/demo/pdp/actions/${openPdpAction.id}/complete`,
    );
    await refreshPdpItems(
      setPdpItems,
      setPdpCurriculumMappings,
      setPdpActions,
      setPdpReviews,
      setPdpReviewSummary,
    );
    setPdpStatus("PDP action completed");
  }

  async function createPdpActionTaskFromPage() {
    setPdpStatus("Creating PDP task...");
    await postJson("/api/v1/portfolios/demo/pdp/actions/task");
    await refreshTasks(setTasks);
    setPdpStatus("PDP task created");
  }

  async function createPdpActionNotificationFromPage() {
    setPdpStatus("Creating PDP notification...");
    await postJson("/api/v1/portfolios/demo/pdp/actions/notification");
    await refreshNotifications(setNotifications);
    setPdpStatus("PDP notification created");
  }

  async function createDashboardSnapshotFromPage() {
    setDashboardSnapshotStatus("Creating dashboard snapshot...");
    await postJson("/api/v1/portfolios/demo/dashboard-snapshots");
    await refreshPortfolioDashboardSnapshots(setDashboardSnapshots);
    setDashboardSnapshotStatus("Dashboard snapshot created");
  }

  async function createProgrammeDashboardSnapshotFromPage() {
    setProgrammeDashboardSnapshotStatus("Creating programme snapshot...");
    await postJson("/api/v1/programmes/demo/dashboard-snapshots");
    await refreshProgrammeDashboardSnapshots(setProgrammeDashboardSnapshots);
    setProgrammeDashboardSnapshotStatus("Programme snapshot created");
  }

  async function createOrganisationDashboardSnapshotFromPage() {
    setOrganisationDashboardSnapshotStatus("Creating organisation snapshot...");
    await postJson("/api/v1/organisations/demo/dashboard-snapshots");
    await refreshOrganisationDashboardSnapshots(
      setOrganisationDashboardSnapshots,
    );
    setOrganisationDashboardSnapshotStatus("Organisation snapshot created");
  }

  async function runWorkflow(key: WorkflowKey) {
    setRunningWorkflow(key);

    try {
      const result = await executeWorkflow(key);
      await refreshRoleData(setRuntimeState, setWorklists);
      if (key === "hospitalImport") {
        await refreshHospitalTransfers(
          setImportedCases,
          setMcpInvocations,
          setDataSharingAgreements,
          setExternalIdentityLinks,
          setIntegrationServiceAccounts,
          setIntegrationSyncRuns,
          setLmsAttendanceImports,
          setHrPlacementImports,
        );
        await refreshActivities(setActivities);
        await refreshProvenanceRecords(setProvenanceRecords);
      }
      setWorkflowResults((current) => [
        { id: crypto.randomUUID(), ...result },
        ...current,
      ]);
    } catch (error) {
      setWorkflowResults((current) => [
        {
          id: crypto.randomUUID(),
          label: workflowLabel(key),
          status: "Failed",
          detail: error instanceof Error ? error.message : "Workflow failed",
        },
        ...current,
      ]);
    } finally {
      setRunningWorkflow(null);
    }
  }

  async function requestAssessment() {
    setAssessmentStatus("Sending assessment request...");
    const body = (await postJson("/api/v1/assessment-requests", {
      assessorEmail,
    })) as { request?: AssessmentRequestView; token?: string };
    if (!body.request?.id || !body.token) {
      throw new Error("Assessment request response was incomplete.");
    }

    setExternalAssessment({ requestId: body.request.id, token: body.token });
    const requests = await refreshAssessments(setAssessmentRequests);
    setFormCurriculumMappings(await fetchFormCurriculumMappings(requests));
    await refreshRoleData(setRuntimeState, setWorklists);
    setAssessmentStatus("Assessment request sent");
  }

  async function submitExternalAssessmentForm() {
    if (!externalAssessment) {
      setAssessmentStatus("Create an assessment request first.");
      return;
    }

    setAssessmentStatus("Submitting external assessor form...");
    await postJson(
      `/api/v1/assessment-requests/${externalAssessment.requestId}/submit`,
      {
        token: externalAssessment.token,
      },
    );
    setExternalAssessment(null);
    const requests = await refreshAssessments(setAssessmentRequests);
    setFormCurriculumMappings(await fetchFormCurriculumMappings(requests));
    await refreshRoleData(setRuntimeState, setWorklists);
    setAssessmentStatus("External assessment submitted");
  }

  async function addFormCurriculumMapping(formSubmissionId: string) {
    setAssessmentStatus("Saving form curriculum mapping...");

    try {
      const body = (await postJson(
        `/api/v1/portfolios/demo/form-submissions/${formSubmissionId}/curriculum-mappings`,
        {
          curriculumNodeId: "hlo2",
          status: "verified",
          metadata: { source: "assessment_page" },
        },
      )) as { mapping?: FormCurriculumMappingView };
      if (!body.mapping) {
        throw new Error("Form curriculum mapping API response was incomplete.");
      }

      setFormCurriculumMappings((current) => [
        body.mapping!,
        ...current.filter(
          (mapping) =>
            mapping.formSubmissionId !== body.mapping!.formSubmissionId ||
            mapping.curriculumNodeId !== body.mapping!.curriculumNodeId,
        ),
      ]);
      setAssessmentStatus("Form curriculum mapping saved");
    } catch (error) {
      setAssessmentStatus(
        error instanceof Error
          ? error.message
          : "Form curriculum mapping save failed",
      );
    }
  }

  async function releaseMsfReportFromPage() {
    setMsfStatus("Releasing MSF report...");
    await postJson("/api/v1/portfolios/demo/msf/release");
    await refreshMsfReports(setMsfReports);
    await refreshRoleData(setRuntimeState, setWorklists);
    setMsfStatus("MSF report released");
  }

  async function invitePatientFeedbackFromPage() {
    setPatientFeedbackStatus("Creating patient feedback invitations...");
    const body = (await postJson(
      "/api/v1/portfolios/demo/patient-feedback/invite",
      { contacts: patientFeedbackContacts.map(trimPatientFeedbackContact) },
    )) as { nominations?: PatientFeedbackInviteView[] };
    setPatientFeedbackInvites(body.nominations ?? []);
    setPatientFeedbackStatus("Patient feedback invitations created");
  }

  function addPatientFeedbackContact() {
    const next = patientFeedbackContacts.length + 1;
    setPatientFeedbackContacts([
      ...patientFeedbackContacts,
      { email: `patient-${next}@example.com`, phone: "" },
    ]);
  }

  function removePatientFeedbackContact(index: number) {
    if (patientFeedbackContacts.length <= 2) return;
    setPatientFeedbackContacts(
      patientFeedbackContacts.filter((_, itemIndex) => itemIndex !== index),
    );
    setSelectedPatientFeedbackContactIndex((selectedIndex) =>
      selectedIndex === null
        ? null
        : selectedIndex === index
          ? null
          : selectedIndex > index
            ? selectedIndex - 1
            : selectedIndex,
    );
  }

  async function addPatientFeedbackInviteToOpenCycleFromPage() {
    const contact = patientFeedbackContacts.at(-1);
    if (!contact) return;

    setPatientFeedbackStatus("Adding patient feedback invitation...");
    const body = (await postJson(
      "/api/v1/portfolios/demo/patient-feedback/invitations",
      { contact: trimPatientFeedbackContact(contact) },
    )) as { nomination?: PatientFeedbackInviteView };
    if (body.nomination) {
      setPatientFeedbackInvites((invites) => [...invites, body.nomination!]);
    }
    setPatientFeedbackStatus("Patient feedback invitation added");
  }

  async function updatePatientFeedbackInviteContactFromPage(inviteId: string) {
    const contact =
      selectedPatientFeedbackContactIndex === null
        ? undefined
        : patientFeedbackContacts[selectedPatientFeedbackContactIndex];
    if (!contact) {
      setPatientFeedbackStatus(
        "Select a patient feedback contact before updating an invitation.",
      );
      return;
    }

    setPatientFeedbackStatus("Updating patient feedback invitation...");
    const body = (await postJson(
      `/api/v1/portfolios/demo/patient-feedback/nominations/${inviteId}/contact`,
      { contact: trimPatientFeedbackContact(contact) },
    )) as { nomination?: PatientFeedbackInviteView };
    const nomination = body.nomination;
    if (nomination) {
      setPatientFeedbackInvites((invites) =>
        invites.map((invite) =>
          invite.id === nomination.id
            ? { ...nomination, token: undefined }
            : invite,
        ),
      );
      setSelectedPatientFeedbackContactIndex(null);
    }
    setPatientFeedbackStatus("Patient feedback invitation updated");
  }

  async function submitPatientFeedbackFromPage() {
    const tokenInvites = patientFeedbackInvites.filter(
      (invite) => invite.token,
    );
    if (tokenInvites.length === 0) {
      setPatientFeedbackStatus("Create patient feedback invitations first.");
      return;
    }

    setPatientFeedbackStatus("Submitting patient feedback responses...");
    for (const invite of tokenInvites) {
      await postJson(
        `/api/v1/patient-feedback/${encodeURIComponent(invite.token ?? "")}/submit`,
      );
    }
    setPatientFeedbackInvites([]);
    await refreshPatientFeedbackReports(setPatientFeedbackReports);
    await refreshRoleData(setRuntimeState, setWorklists);
    setPatientFeedbackStatus("Patient feedback submitted");
  }

  async function cancelPatientFeedbackFromPage() {
    setPatientFeedbackStatus("Cancelling patient feedback invitations...");
    await postJson("/api/v1/portfolios/demo/patient-feedback/cancel");
    setPatientFeedbackInvites([]);
    setPatientFeedbackStatus("Patient feedback invitations cancelled");
  }

  async function cancelPatientFeedbackInviteFromPage(inviteId: string) {
    setPatientFeedbackStatus("Cancelling patient feedback invitation...");
    await postJson(
      `/api/v1/portfolios/demo/patient-feedback/nominations/${inviteId}/cancel`,
    );
    setPatientFeedbackInvites((invites) =>
      invites.filter((invite) => invite.id !== inviteId),
    );
    setPatientFeedbackStatus("Patient feedback invitation cancelled");
  }

  async function resendPatientFeedbackFromPage(inviteId?: string) {
    const invite = inviteId
      ? patientFeedbackInvites.find((item) => item.id === inviteId)
      : patientFeedbackInvites[0];
    if (!invite) {
      setPatientFeedbackStatus("Create patient feedback invitations first.");
      return;
    }

    setPatientFeedbackStatus("Resending patient feedback link...");
    const body = (await postJson(
      `/api/v1/portfolios/demo/patient-feedback/nominations/${invite.id}/resend`,
    )) as { nomination?: PatientFeedbackInviteView };
    const nomination = body.nomination;
    if (nomination) {
      setPatientFeedbackInvites((invites) =>
        invites.map((item) => (item.id === nomination.id ? nomination : item)),
      );
    }
    await refreshNotifications(setNotifications);
    setPatientFeedbackStatus("Patient feedback link resent");
  }

  async function retryPatientFeedbackResendFromPage(inviteId: string) {
    const notification = notifications.find(
      (item) =>
        item.notificationType === "patient_feedback.link_resent" &&
        item.resourceId === inviteId &&
        item.status === "failed",
    );
    if (!notification) {
      setPatientFeedbackStatus("No failed resend delivery to retry.");
      return;
    }

    setPatientFeedbackStatus("Retrying patient feedback resend delivery...");
    await postJson(`/api/v1/notifications/${notification.id}/retry`);
    await refreshNotifications(setNotifications);
    await refreshWorkflow(setWorkflowEvents, setWorkflowRules);
    setPatientFeedbackStatus("Patient feedback resend delivery retried");
  }

  async function submitPublicPatientFeedback(
    token: string,
    answers: { communicationRating: number; comment: string },
  ) {
    setPublicPatientFeedbackStatus("Submitting patient feedback...");
    await postJson(
      `/api/v1/patient-feedback/${encodeURIComponent(token)}/submit`,
      answers,
    );
    setPublicPatientFeedbackStatus("Patient feedback submitted");
  }

  async function acknowledgeArcpOutcomeFromPage() {
    setArcpStatus("Acknowledging ARCP outcome...");
    await postJson("/api/v1/portfolios/demo/arcp/acknowledge");
    await refreshArcpOutcomes(setArcpOutcomes);
    await refreshArcpOutcomeForm(setArcpOutcomeForm);
    await refreshArcpEvidencePackage(setArcpEvidencePackage);
    await refreshArcpReviewerNotes(setArcpReviewerNotes);
    await refreshArcpAccessWindows(setArcpAccessWindows);
    await refreshPdpItems(
      setPdpItems,
      setPdpCurriculumMappings,
      setPdpActions,
      setPdpReviews,
      setPdpReviewSummary,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setArcpStatus("ARCP outcome acknowledged");
  }

  async function refreshArcpOutcomeFormFromPage() {
    setArcpOutcomeFormStatus("Refreshing ARCP outcome form...");
    await refreshArcpOutcomeForm(setArcpOutcomeForm);
    setArcpOutcomeFormStatus("ARCP outcome form refreshed");
  }

  async function submitArcpOutcomeFormFromPage() {
    setArcpOutcomeFormStatus("Submitting ARCP outcome form...");
    await postJson("/api/v1/arcp/outcome-form/submit");
    await refreshArcpOutcomeForm(setArcpOutcomeForm);
    await refreshArcpEvidencePackage(setArcpEvidencePackage);
    await refreshRoleData(setRuntimeState, setWorklists);
    setArcpOutcomeFormStatus("ARCP outcome form submitted");
  }

  async function signArcpOutcomeFormFromPage() {
    setArcpOutcomeFormStatus("Signing ARCP outcome form...");
    await postJson("/api/v1/arcp/outcome-form/sign");
    await refreshArcpOutcomeForm(setArcpOutcomeForm);
    await refreshRoleData(setRuntimeState, setWorklists);
    setArcpOutcomeFormStatus("ARCP outcome form signed");
  }

  async function releaseArcpOutcomeFormFromPage() {
    setArcpOutcomeFormStatus("Releasing ARCP outcome form...");
    await postJson("/api/v1/arcp/outcome-form/release");
    await refreshArcpOutcomeForm(setArcpOutcomeForm);
    await refreshArcpOutcomes(setArcpOutcomes);
    await refreshRoleData(setRuntimeState, setWorklists);
    setArcpOutcomeFormStatus("ARCP outcome form released");
  }

  async function refreshArcpEvidencePackageFromPage() {
    setArcpPackageStatus("Refreshing ARCP evidence package...");
    await refreshArcpEvidencePackage(setArcpEvidencePackage);
    setArcpPackageStatus("ARCP evidence package refreshed");
  }

  async function createArcpReviewerNoteFromPage() {
    setArcpNotesStatus("Saving ARCP reviewer note...");
    await postJson("/api/v1/arcp/reviewer-notes", {
      noteText: "Panel discussion note captured.",
      visibility: "panel",
    });
    await refreshArcpReviewerNotes(setArcpReviewerNotes);
    setArcpNotesStatus("ARCP reviewer note saved");
  }

  async function createArcpAppealFromPage() {
    setArcpAppealStatus("Submitting ARCP appeal...");
    await postJson("/api/v1/arcp/appeals", {
      appealReason: "I want this ARCP outcome reviewed.",
    });
    await refreshArcpAppeals(setArcpAppeals);
    await refreshRoleData(setRuntimeState, setWorklists);
    setArcpAppealStatus("ARCP appeal submitted");
  }

  async function resolveArcpAppealFromPage() {
    const appeal = arcpAppeals.find((item) => item.status === "submitted");
    if (!appeal) {
      setArcpAppealStatus("No submitted ARCP appeal to resolve");
      return;
    }

    setArcpAppealStatus("Resolving ARCP appeal...");
    await postJson(`/api/v1/arcp/appeals/${appeal.id}/resolve`, {
      status: "upheld",
      outcomeNotes: "Appeal reviewed and upheld.",
    });
    await refreshArcpAppeals(setArcpAppeals);
    setArcpAppealStatus("ARCP appeal resolved");
  }

  async function createArcpActionItemFromPage() {
    setArcpActionItemStatus("Creating ARCP action item...");
    await postJson("/api/v1/arcp/action-items", {
      assignedToUserId: "trainee_1",
      title: "Upload updated PDP evidence",
      description: "Complete before the next ARCP review.",
      dueDate: "2026-09-01",
    });
    await refreshArcpActionItems(setArcpActionItems);
    setArcpActionItemStatus("ARCP action item created");
  }

  async function completeArcpActionItemFromPage() {
    const actionItem = arcpActionItems.find((item) => item.status === "open");
    if (!actionItem) {
      setArcpActionItemStatus("No open ARCP action item to complete");
      return;
    }

    setArcpActionItemStatus("Completing ARCP action item...");
    await postJson(`/api/v1/arcp/action-items/${actionItem.id}/complete`);
    await refreshArcpActionItems(setArcpActionItems);
    setArcpActionItemStatus("ARCP action item completed");
  }

  async function createArcpProfilePromptsFromPage() {
    setArcpProfilePromptStatus("Creating ARCP profile prompts...");
    await postJson("/api/v1/arcp/profile-prompts", {
      assignedToUserId: "trainee_1",
      dueDate: "2026-09-24",
    });
    await refreshArcpProfilePrompts(setArcpProfilePrompts);
    await refreshArcpActionItems(setArcpActionItems);
    setArcpProfilePromptStatus("ARCP profile prompts created");
  }

  async function completeArcpProfilePromptFromPage() {
    const prompt =
      arcpProfilePrompts.find(
        (item) =>
          item.title === "Update profile before ARCP" && item.status === "open",
      ) ?? arcpProfilePrompts.find((item) => item.status === "open");
    if (!prompt) {
      setArcpProfilePromptStatus("No open ARCP profile prompt to complete");
      return;
    }

    setArcpProfilePromptStatus("Completing ARCP profile prompt...");
    await postJson(`/api/v1/arcp/profile-prompts/${prompt.id}/complete`);
    await refreshArcpProfilePrompts(setArcpProfilePrompts);
    await refreshArcpActionItems(setArcpActionItems);
    setArcpProfilePromptStatus("ARCP profile prompt completed");
  }

  async function createArcpPromptNotificationsFromPage() {
    setNotificationStatus("Creating notifications...");
    await postJson("/api/v1/notifications/arcp-prompts");
    await refreshNotifications(setNotifications);
    await refreshNotificationTemplates(setNotificationTemplates);
    setNotificationStatus("Notifications created");
  }

  async function saveNotificationTemplateFromPage(
    template: NotificationTemplateUpdate,
  ) {
    setNotificationTemplateStatus("Saving notification template...");
    await postJson("/api/v1/admin/notification-templates", template);
    await refreshNotificationTemplates(setNotificationTemplates);
    setNotificationTemplateStatus("Notification template saved");
  }

  async function markFirstNotificationReadFromPage() {
    const notification =
      notifications.find(
        (item) =>
          item.title === "Update profile before ARCP" &&
          ["unread", "sent"].includes(item.status),
      ) ??
      notifications.find((item) => ["unread", "sent"].includes(item.status));
    if (!notification) {
      setNotificationStatus("No unread notification to mark read");
      return;
    }

    setNotificationStatus("Marking notification read...");
    await postJson(`/api/v1/notifications/${notification.id}/read`);
    await refreshNotifications(setNotifications);
    setNotificationStatus("Notification marked read");
  }

  async function deliverDueNotificationsFromPage() {
    setNotificationStatus("Delivering notifications...");
    setAdminNotificationStatus("Delivering admin notifications...");
    await postJson("/api/v1/notifications/deliver");
    await refreshNotifications(setNotifications);
    await refreshAdminNotifications(setAdminNotifications);
    await refreshWorkflow(setWorkflowEvents, setWorkflowRules);
    setNotificationStatus("Notifications delivered");
    setAdminNotificationStatus("Admin notifications delivered");
  }

  async function generateReminderNotificationsFromPage() {
    setReminderStatus("Generating reminders...");
    await postJson("/api/v1/notifications/reminders");
    await refreshNotifications(setNotifications);
    await refreshAdminNotifications(setAdminNotifications);
    await refreshNotificationTemplates(setNotificationTemplates);
    setReminderStatus("Reminders generated");
  }

  async function markFirstAdminNotificationReadFromPage() {
    const notification =
      adminNotifications.find((item) =>
        ["unread", "sent"].includes(item.status),
      ) ?? adminNotifications.find((item) => item.status !== "read");
    if (!notification) {
      setAdminNotificationStatus("No admin notification to mark read");
      return;
    }

    setAdminNotificationStatus("Marking admin notification read...");
    await postJson(`/api/v1/admin/notifications/${notification.id}/read`);
    await refreshAdminNotifications(setAdminNotifications);
    setAdminNotificationStatus("Admin notification marked read");
  }

  async function retryFailedAdminNotificationFromPage() {
    const notification = adminNotifications.find(
      (item) => item.status === "failed",
    );
    if (!notification) {
      setAdminNotificationStatus("No failed admin notification to retry");
      return;
    }

    setAdminNotificationStatus("Retrying admin notification...");
    await postJson(`/api/v1/notifications/${notification.id}/retry`);
    await refreshAdminNotifications(setAdminNotifications);
    await refreshWorkflow(setWorkflowEvents, setWorkflowRules);
    setAdminNotificationStatus("Admin notification retried");
  }

  async function createReminderTasksFromPage() {
    setTaskStatus("Creating tasks...");
    await postJson("/api/v1/tasks/reminders");
    await refreshTasks(setTasks);
    await refreshWorkflow(setWorkflowEvents, setWorkflowRules);
    setTaskStatus("Tasks created");
  }

  async function completeFirstTaskFromPage() {
    const task =
      tasks.find(
        (item) =>
          item.title === "Assessment request still open" &&
          item.status === "open",
      ) ?? tasks.find((item) => item.status === "open");
    if (!task) {
      setTaskStatus("No open task to complete");
      return;
    }

    setTaskStatus("Completing task...");
    await postJson(`/api/v1/tasks/${task.id}/complete`);
    await refreshTasks(setTasks);
    setTaskStatus("Task completed");
  }

  async function setArcpPromptInAppPreference(inAppEnabled: boolean) {
    setNotificationPreferenceStatus("Saving notification preference...");
    await postJson("/api/v1/notification-preferences", {
      notificationType: "arcp.profile_prompt",
      emailEnabled: true,
      inAppEnabled,
      digestFrequency: "instant",
    });
    await refreshNotificationPreferences(setNotificationPreferences);
    setNotificationPreferenceStatus("Notification preference saved");
  }

  async function setArcpPromptSmsDigestPreference() {
    setNotificationPreferenceStatus("Saving notification preference...");
    await postJson("/api/v1/notification-preferences", {
      notificationType: "arcp.profile_prompt",
      emailEnabled: true,
      inAppEnabled: true,
      smsEnabled: true,
      digestFrequency: "daily",
    });
    await refreshNotificationPreferences(setNotificationPreferences);
    setNotificationPreferenceStatus("Notification preference saved");
  }

  async function setAdminEscalationSmsDigestPreference() {
    setNotificationPreferenceStatus("Saving admin notification preference...");
    await postJson("/api/v1/admin/notification-preferences", {
      notificationType: "arcp.blocker_escalation",
      emailEnabled: false,
      inAppEnabled: true,
      smsEnabled: true,
      digestFrequency: "weekly",
    });
    await refreshAdminNotificationPreferences(setAdminNotificationPreferences);
    setNotificationPreferenceStatus("Admin notification preference saved");
  }

  async function scheduleArcpEventFromPage() {
    setArcpScheduleStatus("Scheduling ARCP event...");
    await postJson("/api/v1/arcp/events", {
      reviewDate: "2026-10-01",
      reviewPeriodStart: "2025-10-01",
      reviewPeriodEnd: "2026-09-30",
    });
    await refreshArcpEvents(setArcpEvents);
    await refreshRoleData(setRuntimeState, setWorklists);
    setArcpScheduleStatus("ARCP event scheduled");
  }

  async function assignArcpReviewerFromPage() {
    setArcpAssignmentStatus("Assigning ARCP reviewer...");
    await postJson("/api/v1/arcp/reviewer-assignments", {
      reviewerUserId: "reviewer_1",
      assignedByUserId: "admin_1",
    });
    await refreshArcpReviewerAssignments(setArcpReviewerAssignments);
    setArcpAssignmentStatus("ARCP reviewer assigned");
  }

  async function grantArcpAccessWindowFromPage() {
    setArcpAccessWindowStatus("Granting ARCP access window...");
    await postJson("/api/v1/arcp/access-windows", {
      reviewerUserId: "reviewer_1",
      startsAt: "2026-09-24T00:00:00Z",
      endsAt: "2026-10-02T00:00:00Z",
      grantedByUserId: "admin_1",
    });
    await refreshArcpAccessWindows(setArcpAccessWindows);
    setArcpAccessWindowStatus("ARCP access window granted");
  }

  async function revokeArcpAccessWindowFromPage() {
    const window = arcpAccessWindows.find((item) => item.status === "active");
    if (!window) {
      setArcpAccessWindowStatus("No active ARCP access window to revoke");
      return;
    }

    setArcpAccessWindowStatus("Revoking ARCP access window...");
    await postJson(`/api/v1/arcp/access-windows/${window.id}/revoke`);
    await refreshArcpAccessWindows(setArcpAccessWindows);
    setArcpAccessWindowStatus("ARCP access window revoked");
  }

  async function generateArcpPreparationChecksFromPage() {
    setArcpPreparationStatus("Generating ARCP preparation checks...");
    await postJson("/api/v1/arcp/preparation-checks");
    await refreshArcpPreparationChecks(setArcpPreparationChecks);
    setArcpPreparationStatus("ARCP preparation checks generated");
  }

  async function requestSupervisionReviewFromPage() {
    setSupervisionStatus("Requesting supervision review...");
    await postJson("/api/v1/portfolios/demo/review-requests");
    await refreshSupervision(
      setReviewRequests,
      setSupervisorReports,
      setSupervisorRelationships,
      setSupervisorRelationshipEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setSupervisionStatus("Review request sent");
  }

  async function submitSupervisorReportFromPage() {
    setSupervisionStatus("Submitting supervisor report...");
    await postJson("/api/v1/portfolios/demo/supervisor-reports");
    await refreshSupervision(
      setReviewRequests,
      setSupervisorReports,
      setSupervisorRelationships,
      setSupervisorRelationshipEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setSupervisionStatus("Supervisor report submitted");
  }

  async function nominateSupervisorFromPage() {
    setSupervisionStatus("Nominating supervisor...");
    await postJson("/api/v1/portfolios/demo/supervisor-relationships", {
      supervisorUserId: "supervisor_2",
      supervisorRole: "clinical_supervisor",
      startsOn: "2026-07-01",
    });
    await refreshSupervision(
      setReviewRequests,
      setSupervisorReports,
      setSupervisorRelationships,
      setSupervisorRelationshipEvents,
    );
    await refreshNotifications(setNotifications);
    await refreshTasks(setTasks);
    setSupervisionStatus("Supervisor nominated");
  }

  async function acceptSupervisorRelationshipFromPage(relationshipId: string) {
    setSupervisionStatus("Accepting supervisor relationship...");
    await postJson(
      `/api/v1/portfolios/demo/supervisor-relationships/${relationshipId}/accept`,
    );
    await refreshSupervision(
      setReviewRequests,
      setSupervisorReports,
      setSupervisorRelationships,
      setSupervisorRelationshipEvents,
    );
    await refreshTasks(setTasks);
    setSupervisionStatus("Supervisor relationship accepted");
  }

  async function extendSupervisorRelationshipFromPage(relationshipId: string) {
    setSupervisionStatus("Extending supervisor relationship...");
    await postJson(
      `/api/v1/portfolios/demo/supervisor-relationships/${relationshipId}/extend`,
      { endsOn: "2026-12-31" },
    );
    await refreshSupervision(
      setReviewRequests,
      setSupervisorReports,
      setSupervisorRelationships,
      setSupervisorRelationshipEvents,
    );
    setSupervisionStatus("Supervisor relationship extended");
  }

  async function changeSupervisorRoleFromPage(relationshipId: string) {
    setSupervisionStatus("Changing supervisor role...");
    await postJson(
      `/api/v1/portfolios/demo/supervisor-relationships/${relationshipId}/role`,
      { supervisorRole: "educational_supervisor" },
    );
    await refreshSupervision(
      setReviewRequests,
      setSupervisorReports,
      setSupervisorRelationships,
      setSupervisorRelationshipEvents,
    );
    setSupervisionStatus("Supervisor role changed");
  }

  async function endSupervisorRelationshipFromPage(relationshipId: string) {
    setSupervisionStatus("Ending supervisor relationship...");
    await postJson(
      `/api/v1/portfolios/demo/supervisor-relationships/${relationshipId}/end`,
    );
    await refreshSupervision(
      setReviewRequests,
      setSupervisorReports,
      setSupervisorRelationships,
      setSupervisorRelationshipEvents,
    );
    setSupervisionStatus("Supervisor relationship ended");
  }

  async function requestExportFromPage() {
    setExportStatus("Requesting export...");
    await postJson("/api/v1/exports");
    await refreshExports(setExportJobs, setExportAuditEvents);
    await refreshRoleData(setRuntimeState, setWorklists);
    setExportStatus("Export requested");
  }

  async function requestArcpPackExportFromPage() {
    setExportStatus("Requesting ARCP pack export...");
    await postJson("/api/v1/arcp/evidence-package/export");
    await refreshExports(setExportJobs, setExportAuditEvents);
    await refreshRoleData(setRuntimeState, setWorklists);
    setExportStatus("ARCP pack export requested");
  }

  async function requestPortfolioZipExportFromPage() {
    setExportStatus("Requesting portfolio ZIP export...");
    await postJson("/api/v1/exports/portfolio-zip");
    await refreshExports(setExportJobs, setExportAuditEvents);
    await refreshRoleData(setRuntimeState, setWorklists);
    setExportStatus("Portfolio ZIP export requested");
  }

  async function requestCsvReportExportFromPage() {
    setExportStatus("Requesting CSV report export...");
    await postJson("/api/v1/exports/csv-report");
    await refreshExports(setExportJobs, setExportAuditEvents);
    await refreshRoleData(setRuntimeState, setWorklists);
    setExportStatus("CSV report export requested");
  }

  async function requestAuditLogExportFromPage() {
    setExportStatus("Requesting audit-log export...");
    await postJson("/api/v1/exports/audit-log");
    await refreshExports(setExportJobs, setExportAuditEvents);
    await refreshRoleData(setRuntimeState, setWorklists);
    setExportStatus("Audit-log export requested");
  }

  async function completeExportFromPage(
    exportType:
      | "portfolio_pdf"
      | "portfolio_zip"
      | "csv_report"
      | "arcp_pack",
  ) {
    const completionPaths = {
      portfolio_pdf: "/api/v1/exports/demo/complete",
      portfolio_zip: "/api/v1/exports/demo/complete-zip",
      csv_report: "/api/v1/exports/demo/complete-csv",
      arcp_pack: "/api/v1/exports/demo/complete-arcp-pack",
    };
    setExportStatus(`Completing ${exportType} export...`);
    await postJson(completionPaths[exportType]);
    await refreshExports(setExportJobs, setExportAuditEvents);
    await refreshRoleData(setRuntimeState, setWorklists);
    setExportStatus(`${exportType} export completed`);
  }

  async function importHospitalCaseFromPage() {
    setHospitalStatus("Importing de-identified case...");
    await postJson("/api/v1/hospital/case-transfers/import");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    await refreshActivities(setActivities);
    await refreshProvenanceRecords(setProvenanceRecords);
    await refreshRoleData(setRuntimeState, setWorklists);
    setHospitalStatus("Hospital case imported");
  }

  async function reviewImportedCaseFromPage(activityId: string) {
    setImportedCaseReviewStatus("Recording imported case review...");
    await postJson(
      `/api/v1/portfolios/demo/imported-cases/${activityId}/review`,
    );
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    await refreshActivities(setActivities);
    await refreshProvenanceRecords(setProvenanceRecords);
    await refreshRoleData(setRuntimeState, setWorklists);
    setImportedCaseReviewStatus("Imported case reviewed");
  }

  async function requestMcpApprovalFromPage() {
    setHospitalStatus("Requesting MCP approval...");
    await postJson("/api/v1/mcp/invocations");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setHospitalStatus("MCP approval requested");
  }

  async function createMcpClientFromPage() {
    setMcpManagementStatus("Creating MCP client...");
    await postJson("/api/v1/mcp/clients");
    await refreshMcpManagement(
      setMcpClients,
      setMcpToolDefinitions,
      setMcpToolPermissions,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setMcpManagementStatus("MCP client created");
  }

  async function createMcpToolFromPage() {
    setMcpManagementStatus("Creating MCP tool...");
    await postJson("/api/v1/mcp/tools");
    await refreshMcpManagement(
      setMcpClients,
      setMcpToolDefinitions,
      setMcpToolPermissions,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setMcpManagementStatus("MCP tool created");
  }

  async function grantMcpToolPermissionFromPage() {
    setMcpManagementStatus("Granting MCP tool permission...");
    await postJson("/api/v1/mcp/tool-permissions");
    await refreshMcpManagement(
      setMcpClients,
      setMcpToolDefinitions,
      setMcpToolPermissions,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setMcpManagementStatus("MCP tool permission granted");
  }

  async function disableMcpClientFromPage(clientId: string) {
    setMcpManagementStatus("Disabling MCP client...");
    await postJson(`/api/v1/mcp/clients/${clientId}/disable`);
    await refreshMcpManagement(
      setMcpClients,
      setMcpToolDefinitions,
      setMcpToolPermissions,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setMcpManagementStatus("MCP client disabled");
  }

  async function disableMcpToolFromPage(toolId: string) {
    setMcpManagementStatus("Disabling MCP tool...");
    await postJson(`/api/v1/mcp/tools/${toolId}/disable`);
    await refreshMcpManagement(
      setMcpClients,
      setMcpToolDefinitions,
      setMcpToolPermissions,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setMcpManagementStatus("MCP tool disabled");
  }

  async function grantAuditorRoleFromPage() {
    setIdentityGovernanceStatus("Granting auditor role...");
    await postJson("/api/v1/identity/role-bindings/auditor");
    await refreshIdentityGovernance(
      setIdentityGovernance,
      setIdentityPermissionAudit,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setIdentityGovernanceStatus("Auditor role granted");
  }

  async function addTraineeCohortMembershipFromPage() {
    setIdentityGovernanceStatus("Adding trainee to cohort...");
    await postJson("/api/v1/identity/cohort-memberships/trainee");
    await refreshIdentityGovernance(
      setIdentityGovernance,
      setIdentityPermissionAudit,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setIdentityGovernanceStatus("Cohort membership added");
  }

  async function leaveCohortMembershipFromPage(membershipId: string) {
    setIdentityGovernanceStatus("Ending cohort membership...");
    await postJson(`/api/v1/identity/cohort-memberships/${membershipId}/leave`);
    await refreshIdentityGovernance(
      setIdentityGovernance,
      setIdentityPermissionAudit,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setIdentityGovernanceStatus("Cohort membership ended");
  }

  async function createIdentityDelegationFromPage() {
    setIdentityGovernanceStatus("Creating delegation...");
    await postJson("/api/v1/identity/delegations");
    await refreshIdentityGovernance(
      setIdentityGovernance,
      setIdentityPermissionAudit,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setIdentityGovernanceStatus("Delegation created");
  }

  async function revokeIdentityDelegationFromPage(delegationId: string) {
    setIdentityGovernanceStatus("Revoking delegation...");
    await postJson(`/api/v1/identity/delegations/${delegationId}/revoke`);
    await refreshIdentityGovernance(
      setIdentityGovernance,
      setIdentityPermissionAudit,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setIdentityGovernanceStatus("Delegation revoked");
  }

  async function requestSupportAccessFromPage() {
    setIdentityGovernanceStatus("Requesting support access...");
    await postJson("/api/v1/identity/support-access-sessions");
    await refreshIdentityGovernance(
      setIdentityGovernance,
      setIdentityPermissionAudit,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setIdentityGovernanceStatus("Support access requested");
  }

  async function approveSupportAccessFromPage(sessionId: string) {
    setIdentityGovernanceStatus("Approving support access...");
    await postJson(
      `/api/v1/identity/support-access-sessions/${sessionId}/approve`,
    );
    await refreshIdentityGovernance(
      setIdentityGovernance,
      setIdentityPermissionAudit,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setIdentityGovernanceStatus("Support access approved");
  }

  async function revokeSupportAccessFromPage(sessionId: string) {
    setIdentityGovernanceStatus("Revoking support access...");
    await postJson(
      `/api/v1/identity/support-access-sessions/${sessionId}/revoke`,
    );
    await refreshIdentityGovernance(
      setIdentityGovernance,
      setIdentityPermissionAudit,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setIdentityGovernanceStatus("Support access revoked");
  }

  async function addAuditorOrganisationMembershipFromPage() {
    setOrganisationGovernanceStatus("Adding auditor organisation membership...");
    await postJson("/api/v1/organisations/memberships/auditor");
    await refreshOrganisationGovernance(setOrganisationGovernance);
    await refreshRoleData(setRuntimeState, setWorklists);
    setOrganisationGovernanceStatus("Auditor organisation membership added");
  }

  async function endOrganisationMembershipFromPage(membershipId: string) {
    setOrganisationGovernanceStatus("Ending organisation membership...");
    await postJson(`/api/v1/organisations/memberships/${membershipId}/end`);
    await refreshOrganisationGovernance(setOrganisationGovernance);
    await refreshRoleData(setRuntimeState, setWorklists);
    setOrganisationGovernanceStatus("Organisation membership ended");
  }

  async function createSimulationTrainingSiteFromPage() {
    setOrganisationGovernanceStatus("Creating simulation training site...");
    await postJson("/api/v1/organisations/training-sites/simulation-centre");
    await refreshOrganisationGovernance(setOrganisationGovernance);
    await refreshRoleData(setRuntimeState, setWorklists);
    setOrganisationGovernanceStatus("Simulation training site created");
  }

  async function createLiaisonDepartmentFromPage() {
    setOrganisationGovernanceStatus("Creating liaison department...");
    await postJson("/api/v1/organisations/departments/liaison-psychiatry");
    await refreshOrganisationGovernance(setOrganisationGovernance);
    await refreshRoleData(setRuntimeState, setWorklists);
    setOrganisationGovernanceStatus("Liaison department created");
  }

  async function createCommunityPlacementCapacityFromPage() {
    setOrganisationGovernanceStatus("Creating community placement capacity...");
    await postJson("/api/v1/organisations/placements/community-capacity");
    await refreshOrganisationGovernance(setOrganisationGovernance);
    await refreshRoleData(setRuntimeState, setWorklists);
    setOrganisationGovernanceStatus("Community placement capacity created");
  }

  async function runHospitalSyncFromPage() {
    setHospitalStatus("Running hospital sync...");
    await postJson("/api/v1/hospital/sync-runs");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setHospitalStatus("Hospital sync completed");
  }

  async function createIntegrationServiceAccountFromPage() {
    setIntegrationStatus("Creating integration service account...");
    await postJson("/api/v1/integrations/service-accounts");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    setIntegrationStatus("Integration service account created");
  }

  async function rotateIntegrationServiceAccountFromPage() {
    const account = integrationServiceAccounts.find(
      (item) => item.status === "active",
    );
    if (!account) {
      setIntegrationStatus("Create an integration service account first.");
      return;
    }

    setIntegrationStatus("Rotating integration service account...");
    await postJson(
      `/api/v1/integrations/service-accounts/${account.id}/rotate`,
    );
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    setIntegrationStatus("Integration service account rotated");
  }

  async function createExternalIdentityLinkFromPage() {
    setIntegrationStatus("Creating external identity link...");
    await postJson("/api/v1/integrations/external-identity-links");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    setIntegrationStatus("External identity link created");
  }

  async function verifyExternalIdentityLinkFromPage() {
    const link = externalIdentityLinks.find(
      (item) => item.status === "pending",
    );
    if (!link) {
      setIntegrationStatus("Create an external identity link first.");
      return;
    }

    setIntegrationStatus("Verifying external identity link...");
    await postJson(
      `/api/v1/integrations/external-identity-links/${link.id}/verify`,
    );
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    setIntegrationStatus("External identity link verified");
  }

  async function createIdentityProviderConnectionFromPage() {
    setIntegrationStatus("Creating identity provider connection...");
    await postJson("/api/v1/integrations/identity-provider/connections");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
      setIntegrationConnections,
    );
    setIntegrationStatus("Identity provider connection created");
  }

  async function linkIdentityProviderFromPage() {
    setIntegrationStatus("Linking identity provider account...");
    await postJson("/api/v1/integrations/identity-provider/links");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
      setIntegrationConnections,
    );
    setIntegrationStatus("Identity provider account linked");
  }

  async function syncIdentityProviderFromPage() {
    setIntegrationStatus("Syncing identity provider users...");
    await postJson("/api/v1/integrations/identity-provider/sync");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
      setIntegrationConnections,
    );
    setIntegrationStatus("Identity provider sync completed");
  }

  async function createSmartConnectionFromPage() {
    setIntegrationStatus("Creating SMART-on-FHIR connection...");
    await postJson("/api/v1/integrations/smart/connections");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
      setIntegrationConnections,
      setSmartLaunchSessions,
      setSourceResourceReferences,
    );
    setIntegrationStatus("SMART-on-FHIR connection created");
  }

  async function startSmartLaunchFromPage() {
    setIntegrationStatus("Starting SMART launch...");
    await postJson("/api/v1/integrations/smart/launch");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
      setIntegrationConnections,
      setSmartLaunchSessions,
      setSourceResourceReferences,
    );
    setIntegrationStatus("SMART launch started");
  }

  async function completeSmartLaunchFromPage() {
    setIntegrationStatus("Completing SMART callback...");
    await postJson("/api/v1/integrations/smart/callback");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
      setIntegrationConnections,
      setSmartLaunchSessions,
      setSourceResourceReferences,
    );
    setIntegrationStatus("SMART launch authorized");
  }

  async function captureSmartSourceResourceFromPage() {
    setIntegrationStatus("Capturing FHIR source resource...");
    await postJson("/api/v1/integrations/smart/source-resource-reference");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
      setIntegrationConnections,
      setSmartLaunchSessions,
      setSourceResourceReferences,
    );
    setIntegrationStatus("FHIR source resource captured");
  }

  async function createDataSharingAgreementFromPage() {
    setIntegrationStatus("Creating data sharing agreement...");
    await postJson("/api/v1/integrations/data-sharing-agreements");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    setIntegrationStatus("Data sharing agreement created");
  }

  async function createLmsDataSharingAgreementFromPage() {
    setIntegrationStatus("Creating LMS data sharing agreement...");
    await postJson("/api/v1/integrations/data-sharing-agreements/lms");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    setIntegrationStatus("LMS data sharing agreement created");
  }

  async function importLmsAttendanceFromPage() {
    setIntegrationStatus("Importing LMS attendance...");
    await postJson("/api/v1/integrations/lms/attendance/import");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    await refreshActivities(setActivities);
    await refreshProvenanceRecords(setProvenanceRecords);
    await refreshRoleData(setRuntimeState, setWorklists);
    setIntegrationStatus("LMS attendance imported");
  }

  async function createHrDataSharingAgreementFromPage() {
    setIntegrationStatus("Creating HR data sharing agreement...");
    await postJson("/api/v1/integrations/data-sharing-agreements/hr");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    setIntegrationStatus("HR data sharing agreement created");
  }

  async function importHrPlacementFromPage() {
    setIntegrationStatus("Importing HR placement...");
    await postJson("/api/v1/integrations/hr/placements/import");
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    await refreshProvenanceRecords(setProvenanceRecords);
    await refreshRoleData(setRuntimeState, setWorklists);
    setIntegrationStatus("HR placement imported");
  }

  async function disableDataSharingAgreementFromPage() {
    const agreement = dataSharingAgreements.find(
      (item) =>
        item.agreementType === "ehr_to_portfolio" && item.status === "active",
    );
    if (!agreement) {
      setIntegrationStatus("Create an active data sharing agreement first.");
      return;
    }

    setIntegrationStatus("Disabling data sharing agreement...");
    await postJson(
      `/api/v1/integrations/data-sharing-agreements/${agreement.id}/disable`,
    );
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    setIntegrationStatus("Data sharing agreement disabled");
  }

  async function expireDataSharingAgreementFromPage() {
    const agreement = dataSharingAgreements.find(
      (item) =>
        item.agreementType === "ehr_to_portfolio" && item.status === "active",
    );
    if (!agreement) {
      setIntegrationStatus("Create an active data sharing agreement first.");
      return;
    }

    setIntegrationStatus("Expiring data sharing agreement...");
    await postJson(
      `/api/v1/integrations/data-sharing-agreements/${agreement.id}/expire`,
    );
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    setIntegrationStatus("Data sharing agreement expired");
  }

  async function renewDataSharingAgreementFromPage() {
    const agreement = dataSharingAgreements.find(
      (item) =>
        item.agreementType === "ehr_to_portfolio" && item.status !== "active",
    );
    if (!agreement) {
      setIntegrationStatus("Expire or disable a data sharing agreement first.");
      return;
    }

    setIntegrationStatus("Renewing data sharing agreement...");
    await postJson(
      `/api/v1/integrations/data-sharing-agreements/${agreement.id}/renew`,
    );
    await refreshHospitalTransfers(
      setImportedCases,
      setMcpInvocations,
      setDataSharingAgreements,
      setExternalIdentityLinks,
      setIntegrationServiceAccounts,
      setIntegrationSyncRuns,
      setLmsAttendanceImports,
      setHrPlacementImports,
    );
    setIntegrationStatus("Data sharing agreement renewed");
  }

  async function runAiRedactionScanFromPage() {
    const activity = activities[0];
    if (!activity) {
      setAiStatus("Create evidence before running redaction scan.");
      return;
    }

    setAiStatus("Running AI redaction scan...");
    await postJson("/api/v1/ai/redaction-scan", {
      activityId: activity.id,
    });
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshActivities(setActivities);
    await refreshCaseLogSafetyChecks(setCaseLogSafetyChecks);
    await refreshCompliancePassport(setCompliancePassport);
    await refreshArcpReadiness(setArcpReadiness);
    setAiStatus("AI redaction finding generated");
  }

  async function reviewAiRedactionFindingFromPage(
    status: "accepted" | "false_positive" | "human_approved",
  ) {
    const finding = aiRedactionFindings.find((item) => item.status === "open");
    if (!finding) {
      setAiStatus("Run an AI redaction scan first.");
      return;
    }

    setAiStatus("Reviewing AI redaction finding...");
    await postJson(`/api/v1/ai/redaction-findings/${finding.id}/review`, {
      status,
    });
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshActivities(setActivities);
    await refreshCaseLogSafetyChecks(setCaseLogSafetyChecks);
    await refreshCompliancePassport(setCompliancePassport);
    await refreshArcpReadiness(setArcpReadiness);
    setAiStatus("AI redaction finding reviewed");
  }

  async function createAiSuggestionFromPage() {
    setAiStatus("Creating AI suggestion...");
    await postJson("/api/v1/ai/suggestions");
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI suggestion created");
  }

  async function createAiEvidenceQualityFeedbackFromPage() {
    const activity = activities[0];
    if (!activity) {
      setAiStatus("Create evidence before generating feedback.");
      return;
    }

    setAiStatus("Generating AI evidence feedback...");
    await postJson("/api/v1/ai/evidence-quality-feedback", {
      activityId: activity.id,
    });
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI evidence feedback generated");
  }

  async function createAiPortfolioGapSummaryFromPage() {
    setAiStatus("Generating AI portfolio gap summary...");
    await postJson("/api/v1/ai/portfolio-gap-summary");
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI portfolio gap summary generated");
  }

  async function createAiPdpSuggestionFromPage() {
    setAiStatus("Generating AI PDP suggestion...");
    await postJson("/api/v1/ai/pdp-suggestion");
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI PDP suggestion generated");
  }

  async function createAiCertificateExtractionFromPage() {
    const activity = activities[0];
    if (!activity) {
      setAiStatus("Create evidence before extracting certificate metadata.");
      return;
    }

    setAiStatus("Extracting AI certificate metadata...");
    await postJson("/api/v1/ai/certificate-extraction", {
      activityId: activity.id,
    });
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI certificate metadata extracted");
  }

  async function createAiFormPrefillFromPage() {
    const activity = activities[0];
    if (!activity) {
      setAiStatus("Create evidence before generating form pre-fill.");
      return;
    }

    setAiStatus("Generating AI form pre-fill...");
    await postJson("/api/v1/ai/form-prefill", {
      activityId: activity.id,
      formType: "supervisor_review",
    });
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI form pre-fill generated");
  }

  async function createAiCurriculumCrosswalkFromPage() {
    setAiStatus("Generating AI curriculum crosswalk...");
    await postJson("/api/v1/ai/curriculum-crosswalk-suggestion");
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI curriculum crosswalk generated");
  }

  async function createAiAdminReportingFromPage() {
    setAiStatus("Generating AI admin report query...");
    await postJson("/api/v1/ai/admin-reporting-assistant", {
      prompt:
        "Find portfolios with ARCP readiness blockers and missing mandatory evidence.",
    });
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI admin report query generated");
  }

  async function createAiCaseLogDeidentificationFromPage() {
    const activity =
      activities.find((item) => item.activityType === "case_log") ??
      activities[0];
    if (!activity) {
      setAiStatus(
        "Create evidence before generating case log de-identification.",
      );
      return;
    }

    setAiStatus("Generating AI case log de-identification...");
    await postJson("/api/v1/ai/case-log-deidentification", {
      activityId: activity.id,
    });
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI case log de-identification generated");
  }

  async function createAiSupervisorSummaryFromPage() {
    setAiStatus("Generating AI supervisor summary...");
    await postJson("/api/v1/ai/supervisor-summary");
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI supervisor summary generated");
  }

  async function createAiArcpSummaryFromPage() {
    setAiStatus("Generating AI ARCP summary...");
    await postJson("/api/v1/ai/arcp-summary");
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI ARCP summary generated");
  }

  async function acceptPendingAiSuggestionFromPage() {
    const suggestion = aiSuggestions.find(
      (item) => item.status === "pending" && item.suggestionType === "mapping",
    );
    if (!suggestion) {
      setAiStatus("Create an AI suggestion first.");
      return;
    }

    setAiStatus("Accepting AI suggestion...");
    await patchJson(`/api/v1/ai/suggestions/${suggestion.id}`);
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI suggestion accepted");
  }

  async function acceptAiArcpSummaryAsNoteFromPage() {
    const suggestion = aiSuggestions.find(
      (item) =>
        item.status === "pending" && item.suggestionType === "arcp_summary",
    );
    if (!suggestion) {
      setAiStatus("Generate an AI ARCP summary first.");
      return;
    }

    setAiStatus("Accepting AI ARCP summary into notes...");
    await postJson(`/api/v1/ai/arcp-summary/${suggestion.id}/accept-note`);
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshArcpReviewerNotes(setArcpReviewerNotes);
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI ARCP summary accepted into notes");
  }

  async function editAiArcpSummaryFromPage() {
    const suggestion = aiSuggestions.find(
      (item) =>
        item.status === "pending" && item.suggestionType === "arcp_summary",
    );
    if (!suggestion) {
      setAiStatus("Generate an AI ARCP summary first.");
      return;
    }

    setAiStatus("Editing AI ARCP summary...");
    await patchJson(`/api/v1/ai/arcp-summary/${suggestion.id}`, {
      summaryText:
        "Edited ARCP panel summary: Smoke test case log and observed outpatient assessment are ready for panel discussion.",
      rationale: "Reviewer edited the AI summary for panel wording.",
    });
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    setAiStatus("AI ARCP summary edited");
  }

  async function rejectAiArcpSummaryFromPage() {
    const suggestion = aiSuggestions.find(
      (item) =>
        item.status === "pending" && item.suggestionType === "arcp_summary",
    );
    if (!suggestion) {
      setAiStatus("Generate an AI ARCP summary first.");
      return;
    }

    setAiStatus("Rejecting AI ARCP summary...");
    await postJson(`/api/v1/ai/arcp-summary/${suggestion.id}/reject`, {
      rationale:
        "Reviewer rejected this AI summary because it needs panel discussion.",
    });
    await refreshAiGovernance(
      setAiSuggestions,
      setAiJobs,
      setAiModelRuns,
      setAiUsageLedger,
      setAiEvidenceSummaries,
      setAiRedactionFindings,
      setAiAuditEvents,
    );
    await refreshRoleData(setRuntimeState, setWorklists);
    setAiStatus("AI ARCP summary rejected");
  }

  async function refreshCompliancePassportFromPage() {
    setComplianceStatus("Refreshing compliance passport...");
    await refreshCompliancePassport(setCompliancePassport);
    setComplianceStatus("Compliance passport refreshed");
  }

  async function refreshArcpReadinessFromPage() {
    setArcpReadinessStatus("Refreshing ARCP readiness...");
    await refreshArcpReadiness(setArcpReadiness);
    setArcpReadinessStatus("ARCP readiness refreshed");
  }

  async function runLegacyImportFromPage() {
    setImportStatus("Running legacy import...");
    await postJson("/api/v1/imports/legacy");
    await refreshImportAdminState(setImportAdminState);
    setImportStatus("Legacy import completed");
  }

  async function runFailedLegacyImportFromPage() {
    setImportStatus("Running failed legacy import check...");
    await postJson("/api/v1/imports/legacy/failed");
    await refreshImportAdminState(setImportAdminState);
    setImportStatus("Failed import row recorded");
  }

  async function updateImportMappingTemplateFromPage() {
    setImportStatus("Updating import mapping template...");
    await postJson("/api/v1/imports/templates/demo");
    await refreshImportAdminState(setImportAdminState);
    setImportStatus("Import mapping template updated");
  }

  async function uploadStagedLegacyImportFromPage() {
    setImportStatus("Uploading staged legacy import...");
    await postJson("/api/v1/imports/legacy/upload");
    await refreshImportAdminState(setImportAdminState);
    setImportStatus("Staged legacy import uploaded");
  }

  async function validateStagedLegacyImportFromPage() {
    setImportStatus("Validating staged legacy import...");
    await postJson("/api/v1/imports/legacy/validate");
    await refreshImportAdminState(setImportAdminState);
    setImportStatus("Staged legacy import validated");
  }

  async function completeStagedLegacyImportFromPage() {
    setImportStatus("Completing staged legacy import...");
    await postJson("/api/v1/imports/legacy/import");
    await refreshImportAdminState(setImportAdminState);
    setImportStatus("Staged legacy import completed");
  }

  async function rollbackLegacyImportFromPage() {
    setImportStatus("Rolling back legacy import...");
    await postJson("/api/v1/imports/legacy/rollback");
    await refreshImportAdminState(setImportAdminState);
    setImportStatus("Legacy import rolled back");
  }

  async function updateRetentionPolicyFromPage() {
    setImportStatus("Updating retention policy...");
    await postJson("/api/v1/retention-policies/demo");
    await refreshImportAdminState(setImportAdminState);
    setImportStatus("Retention policy updated");
  }

  async function updateRetentionPolicyFromRetentionPage() {
    setRetentionStatus("Updating retention policy...");
    await postJson("/api/v1/retention-policies/demo");
    await refreshImportAdminState(setImportAdminState);
    setRetentionStatus("Retention policy updated");
  }

  async function enableReadOnlyMigrationFromPage() {
    setImportStatus("Enabling read-only migration mode...");
    await postJson("/api/v1/migration/read-only");
    await refreshImportAdminState(setImportAdminState);
    setImportStatus("Read-only migration mode enabled");
  }

  async function enableReadOnlyMigrationFromMigrationPage() {
    setMigrationStatus("Enabling read-only migration mode...");
    await postJson("/api/v1/migration/read-only");
    await refreshImportAdminState(setImportAdminState);
    setMigrationStatus("Read-only migration mode enabled");
  }

  async function createArchiveJobFromPage() {
    setArchiveJobStatus("Queueing archive job...");
    await postJson("/api/v1/archive-jobs/demo");
    await refreshArchiveJobs(setArchiveJobs);
    setArchiveJobStatus("Archive job queued");
  }

  async function completeArchiveJobFromPage() {
    setArchiveJobStatus("Completing archive job...");
    await postJson("/api/v1/archive-jobs/demo/complete");
    await refreshArchiveJobs(setArchiveJobs);
    setArchiveJobStatus("Archive job completed");
  }

  async function failArchiveJobFromPage() {
    setArchiveJobStatus("Failing archive job...");
    await postJson("/api/v1/archive-jobs/demo/fail");
    await refreshArchiveJobs(setArchiveJobs);
    setArchiveJobStatus("Archive job failed");
  }

  async function retryArchiveJobFromPage() {
    setArchiveJobStatus("Retrying archive job...");
    await postJson("/api/v1/archive-jobs/demo/retry");
    await refreshArchiveJobs(setArchiveJobs);
    setArchiveJobStatus("Archive job retried");
  }

  async function importExamResultFromPage() {
    setExamStatus("Importing exam result...");
    await postJson("/api/v1/exams/results/import");
    await refreshExamAdminState(setExamAdminState);
    await refreshCompliancePassport(setCompliancePassport);
    await refreshArcpReadiness(setArcpReadiness);
    setExamStatus("Exam result imported");
  }

  async function createMandatoryEvidenceFromPage() {
    setMandatoryEvidenceStatus("Creating mandatory evidence...");
    await postJson("/api/v1/mandatory-evidence/demo");
    await refreshMandatoryEvidenceAdminState(setMandatoryEvidenceState);
    await refreshCompliancePassport(setCompliancePassport);
    await refreshArcpReadiness(setArcpReadiness);
    setMandatoryEvidenceStatus("Mandatory evidence certificate verified");
  }

  async function createTrainingTimeRecordFromPage() {
    setTrainingTimeStatus("Recording training time...");
    await postJson("/api/v1/training-time/demo");
    await refreshTrainingTimeState(setTrainingTimeState);
    await refreshCompliancePassport(setCompliancePassport);
    await refreshArcpReadiness(setArcpReadiness);
    setTrainingTimeStatus("Training time recorded");
  }

  const patientFeedbackToken = publicPatientFeedbackToken(path);
  if (patientFeedbackToken) {
    return (
      <PatientFeedbackPublicPage
        status={publicPatientFeedbackStatus}
        onSubmit={(answers) =>
          void submitPublicPatientFeedback(patientFeedbackToken, answers)
        }
      />
    );
  }

  const evidenceTitleMissing = title.trim() === "";

  return (
    <main className="shell">
      <aside className="sidebar" aria-label="Primary">
        <strong>E-Portfolio</strong>
        <nav>
          <span className="nav-section">Review path</span>
          <a
            className="nav-primary"
            href="/app/demo-guide"
            onClick={(event) => routeClick(event, navigate)}
          >
            Demo guide
          </a>
          <a
            href="/app/portfolios/demo"
            onClick={(event) => routeClick(event, navigate)}
          >
            Portfolio
          </a>
          <a
            href="/app/portfolios/demo/career-history"
            onClick={(event) => routeClick(event, navigate)}
          >
            Career history
          </a>
          <a
            href="/app/portfolios/demo/folder-review-setup"
            onClick={(event) => routeClick(event, navigate)}
          >
            Folder review setup
          </a>
          <a
            href="/app/portfolios/demo/settings"
            onClick={(event) => routeClick(event, navigate)}
          >
            Portfolio settings
          </a>
          <a
            href="/app/portfolios/demo/pdp"
            onClick={(event) => routeClick(event, navigate)}
          >
            PDP
          </a>
          <a
            href="/app/portfolios/demo/pdp/mappings"
            onClick={(event) => routeClick(event, navigate)}
          >
            PDP mappings
          </a>
          <span className="nav-section">Reporting</span>
          <a
            href="/app/trainee/dashboard"
            onClick={(event) => routeClick(event, navigate)}
          >
            Trainee dashboard
          </a>
          <a
            href="/app/portfolio-reporting"
            onClick={(event) => routeClick(event, navigate)}
          >
            Portfolio reporting
          </a>
          <a
            href="/app/dashboard-snapshots"
            onClick={(event) => routeClick(event, navigate)}
          >
            Snapshots
          </a>
          <a
            href="/app/placement/quality"
            onClick={(event) => routeClick(event, navigate)}
          >
            Placement quality
          </a>
          <a
            href="/app/feedback-reporting"
            onClick={(event) => routeClick(event, navigate)}
          >
            Feedback reporting
          </a>
          <a
            href="/app/assessment-reporting"
            onClick={(event) => routeClick(event, navigate)}
          >
            Assessment reporting
          </a>
          <a
            href="/app/wpba-counts"
            onClick={(event) => routeClick(event, navigate)}
          >
            WPBA counts
          </a>
          <a
            href="/app/curriculum-coverage"
            onClick={(event) => routeClick(event, navigate)}
          >
            Curriculum coverage
          </a>
          <a
            href="/app/coverage-snapshots"
            onClick={(event) => routeClick(event, navigate)}
          >
            Coverage snapshots
          </a>
          <a
            href="/app/requirement-progress"
            onClick={(event) => routeClick(event, navigate)}
          >
            Requirement progress
          </a>
          <a
            href="/app/readiness-reporting"
            onClick={(event) => routeClick(event, navigate)}
          >
            Readiness report
          </a>
          <a
            href="/app/certificate-expiry"
            onClick={(event) => routeClick(event, navigate)}
          >
            Certificate expiry
          </a>
          <a
            href="/app/ltft-progression"
            onClick={(event) => routeClick(event, navigate)}
          >
            LTFT progression
          </a>
          <a
            href="/app/outcome-distribution"
            onClick={(event) => routeClick(event, navigate)}
          >
            Outcome distribution
          </a>
          <a
            href="/app/appeals-follow-up"
            onClick={(event) => routeClick(event, navigate)}
          >
            Appeals follow-up
          </a>
          <a
            href="/app/supervisor-workload"
            onClick={(event) => routeClick(event, navigate)}
          >
            Supervisor workload
          </a>
          <a
            href="/app/data-access-audit"
            onClick={(event) => routeClick(event, navigate)}
          >
            Access audit
          </a>
          <a
            href="/app/missing-supervision-feedback"
            onClick={(event) => routeClick(event, navigate)}
          >
            Missing requirements
          </a>
          <span className="nav-section">Operations</span>
          <a
            href="/app/notifications"
            onClick={(event) => routeClick(event, navigate)}
          >
            Notifications
          </a>
          <a
            href="/app/notification-operations"
            onClick={(event) => routeClick(event, navigate)}
          >
            Notification operations
          </a>
          <a
            href="/app/notification-preferences"
            onClick={(event) => routeClick(event, navigate)}
          >
            Notification settings
          </a>
          <a
            href="/app/reminders"
            onClick={(event) => routeClick(event, navigate)}
          >
            Reminders
          </a>
          <a href="/app/tasks" onClick={(event) => routeClick(event, navigate)}>
            Tasks
          </a>
          <a
            href="/app/workflow-operations"
            onClick={(event) => routeClick(event, navigate)}
          >
            Workflow operations
          </a>
          <span className="nav-section">Portfolio workflows</span>
          <a
            href="/app/portfolios/demo/evidence/new"
            onClick={(event) => routeClick(event, navigate)}
          >
            Add evidence
          </a>
          <a
            href="/app/portfolios/demo/activities/ai-check"
            onClick={(event) => routeClick(event, navigate)}
          >
            Activity AI check
          </a>
          <a
            href="/app/portfolios/demo/activities/revisions"
            onClick={(event) => routeClick(event, navigate)}
          >
            Activity revisions
          </a>
          <a
            href="/app/portfolios/demo/activities/mappings"
            onClick={(event) => routeClick(event, navigate)}
          >
            Activity mappings
          </a>
          <a
            href="/app/portfolios/demo/activities/suggested-mappings"
            onClick={(event) => routeClick(event, navigate)}
          >
            Suggested mappings
          </a>
          <a
            href="/app/portfolios/demo/imported-cases"
            onClick={(event) => routeClick(event, navigate)}
          >
            Imported case review
          </a>
          <a
            href="/app/portfolios/demo/assessments"
            onClick={(event) => routeClick(event, navigate)}
          >
            Assessments
          </a>
          <a
            href="/app/portfolios/demo/assessments/form-mappings"
            onClick={(event) => routeClick(event, navigate)}
          >
            Form mappings
          </a>
          <a
            href="/app/admin/form-builder"
            onClick={(event) => routeClick(event, navigate)}
          >
            Form builder
          </a>
          <a
            href="/app/portfolios/demo/msf"
            onClick={(event) => routeClick(event, navigate)}
          >
            MSF
          </a>
          <a
            href="/app/portfolios/demo/patient-feedback"
            onClick={(event) => routeClick(event, navigate)}
          >
            Patient feedback
          </a>
          <a
            href="/app/portfolios/demo/arcp/outcome"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP outcome
          </a>
          <a
            href="/app/portfolios/demo/arcp/appeal"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP appeal
          </a>
          <a
            href="/app/portfolios/demo/supervision"
            onClick={(event) => routeClick(event, navigate)}
          >
            Supervision
          </a>
          <a
            href="/app/portfolios/demo/compliance"
            onClick={(event) => routeClick(event, navigate)}
          >
            Compliance
          </a>
          <a
            href="/app/portfolios/demo/training-time"
            onClick={(event) => routeClick(event, navigate)}
          >
            Training time
          </a>
          <span className="nav-section">Role workspaces</span>
          <a
            href="/app/supervisor"
            onClick={(event) => routeClick(event, navigate)}
          >
            Supervisor
          </a>
          <a
            href="/app/arcp/reviewer"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP reviewer
          </a>
          <a
            href="/app/arcp/reviewer-overview"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP overview
          </a>
          <a
            href="/app/arcp/outcome-form"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP form
          </a>
          <a
            href="/app/arcp/readiness"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP readiness
          </a>
          <a
            href="/app/arcp/evidence-package"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP package
          </a>
          <a
            href="/app/arcp/reviewer-notes"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP notes
          </a>
          <a
            href="/app/arcp/action-items"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP actions
          </a>
          <a
            href="/app/arcp/profile-prompts"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP prompts
          </a>
          <a
            href="/app/admin/arcp"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP admin
          </a>
          <a
            href="/app/admin/arcp/schedule"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP schedule
          </a>
          <a
            href="/app/admin/arcp/assignments"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP assignments
          </a>
          <a
            href="/app/admin/arcp/access-windows"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP access
          </a>
          <a
            href="/app/arcp/preparation-checks"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP checks
          </a>
          <a
            href="/app/admin/arcp/appeals"
            onClick={(event) => routeClick(event, navigate)}
          >
            ARCP appeals
          </a>
          <span className="nav-section">Administration</span>
          <a
            href="/app/admin/notifications"
            onClick={(event) => routeClick(event, navigate)}
          >
            Admin notifications
          </a>
          <a
            href="/app/admin/notification-preferences"
            onClick={(event) => routeClick(event, navigate)}
          >
            Admin notification settings
          </a>
          <a
            href="/app/admin/notification-templates"
            onClick={(event) => routeClick(event, navigate)}
          >
            Notification templates
          </a>
          <a
            href="/app/admin/exports"
            onClick={(event) => routeClick(event, navigate)}
          >
            Exports
          </a>
          <a
            href="/app/admin/operations"
            onClick={(event) => routeClick(event, navigate)}
          >
            Admin operations
          </a>
          <a
            href="/app/admin/identity"
            onClick={(event) => routeClick(event, navigate)}
          >
            Identity governance
          </a>
          <a
            href="/app/admin/organisations"
            onClick={(event) => routeClick(event, navigate)}
          >
            Organisation governance
          </a>
          <a
            href="/app/admin/portfolio-types"
            onClick={(event) => routeClick(event, navigate)}
          >
            Portfolio types
          </a>
          <a
            href="/app/admin/activity-templates"
            onClick={(event) => routeClick(event, navigate)}
          >
            Activity templates
          </a>
          <a
            href="/app/admin/imports"
            onClick={(event) => routeClick(event, navigate)}
          >
            Imports
          </a>
          <a
            href="/app/admin/migration"
            onClick={(event) => routeClick(event, navigate)}
          >
            Migration
          </a>
          <a
            href="/app/admin/retention"
            onClick={(event) => routeClick(event, navigate)}
          >
            Retention
          </a>
          <a
            href="/app/admin/archive-jobs"
            onClick={(event) => routeClick(event, navigate)}
          >
            Archive jobs
          </a>
          <a
            href="/app/admin/exams"
            onClick={(event) => routeClick(event, navigate)}
          >
            Exam results
          </a>
          <a
            href="/app/admin/mandatory-evidence"
            onClick={(event) => routeClick(event, navigate)}
          >
            Mandatory evidence
          </a>
          <a
            href="/app/admin/ai"
            onClick={(event) => routeClick(event, navigate)}
          >
            AI governance
          </a>
          <a
            href="/app/admin/ai-policy"
            onClick={(event) => routeClick(event, navigate)}
          >
            AI policy
          </a>
          <a
            href="/app/admin/ai-usage"
            onClick={(event) => routeClick(event, navigate)}
          >
            AI usage
          </a>
          <a
            href="/app/admin/prompt-versions"
            onClick={(event) => routeClick(event, navigate)}
          >
            Prompt versions
          </a>
          <a
            href="/app/admin/mcp"
            onClick={(event) => routeClick(event, navigate)}
          >
            MCP management
          </a>
          <span className="nav-section">Governance</span>
          <a
            href="/app/integrations/governance-audit"
            onClick={(event) => routeClick(event, navigate)}
          >
            Integration audit
          </a>
          <a
            href="/app/ai/oversight"
            onClick={(event) => routeClick(event, navigate)}
          >
            AI oversight
          </a>
          <span className="nav-section">Dashboards</span>
          <a
            href="/app/college/governance"
            onClick={(event) => routeClick(event, navigate)}
          >
            College governance
          </a>
          <a
            href="/app/organisation/snapshots"
            onClick={(event) => routeClick(event, navigate)}
          >
            Organisation snapshots
          </a>
          <a
            href="/app/deanery/training"
            onClick={(event) => routeClick(event, navigate)}
          >
            Deanery training
          </a>
          <a
            href="/app/programme/director"
            onClick={(event) => routeClick(event, navigate)}
          >
            Programme director
          </a>
          <a
            href="/app/programme/outcomes"
            onClick={(event) => routeClick(event, navigate)}
          >
            Programme outcomes
          </a>
          <a
            href="/app/programme/snapshots"
            onClick={(event) => routeClick(event, navigate)}
          >
            Programme snapshots
          </a>
          <a
            href="/app/supervisor/dashboard"
            onClick={(event) => routeClick(event, navigate)}
          >
            Supervisor dashboard
          </a>
          <a
            href="/app/assessor/dashboard"
            onClick={(event) => routeClick(event, navigate)}
          >
            Assessor dashboard
          </a>
          <a
            href="/app/auditor/dashboard"
            onClick={(event) => routeClick(event, navigate)}
          >
            Auditor dashboard
          </a>
          <a
            href="/app/auditor/lineage"
            onClick={(event) => routeClick(event, navigate)}
          >
            Data lineage
          </a>
          <a
            href="/app/revalidation/dashboard"
            onClick={(event) => routeClick(event, navigate)}
          >
            Revalidation dashboard
          </a>
          <a
            href="/app/hospital/case-transfers"
            onClick={(event) => routeClick(event, navigate)}
          >
            Hospital transfers
          </a>
          <a
            href="/app/hospital/integration"
            onClick={(event) => routeClick(event, navigate)}
          >
            Hospital integration
          </a>
        </nav>
      </aside>
      <section className="workspace">
        <header className="topline">
          <div>
            <span className="eyebrow">Learner workspace</span>
            <h1>{timeline.title}</h1>
          </div>
          <div className="status" data-testid="coverage-status">
            {timeline.coverageLabel}
          </div>
        </header>

        {path.includes("/app/demo-guide") ? (
          <DemoGuidePage />
        ) : path.includes("/app/portfolios/demo/settings") ? (
          <PortfolioSettingsPage
            status={evidenceStatus}
            settings={portfolioSettings}
            onEnableStrict={() => void enableStrictPortfolioSettingsFromPage()}
          />
        ) : path.includes("/app/portfolios/demo/career-history") ? (
          <CareerHistoryPage
            status={evidenceStatus}
            careerEntries={careerEntries}
            onCreateTrainingPost={() => void createCareerTrainingPostFromPage()}
          />
        ) : path.includes("/app/portfolios/demo/folder-review-setup") ? (
          <FolderReviewSetupPage
            status={evidenceStatus}
            trainingStages={trainingStages}
            portfolioFolders={portfolioFolders}
            reviewPeriods={reviewPeriods}
            onCreateLiaisonSetup={() =>
              void createLiaisonFolderReviewSetupFromPage()
            }
          />
        ) : path.includes("/app/admin/portfolio-types") ? (
          <PortfolioTypeAdminPage
            status={evidenceStatus}
            portfolioTypes={portfolioTypes}
            portfolioTypeVersions={portfolioTypeVersions}
            onCreateReviewLayout={() =>
              void createPortfolioTypeReviewLayoutFromPage()
            }
          />
        ) : path.includes("/app/admin/activity-templates") ? (
          <ActivityTemplateAdminPage
            status={evidenceStatus}
            activityTemplates={activityTemplates}
            activityTemplateVersions={activityTemplateVersions}
            visibilityRules={activityTemplateVisibilityRules}
            onCreateStructuredReflection={() =>
              void createStructuredReflectionTemplateFromPage()
            }
          />
        ) : path.includes("/app/portfolios/demo/imported-cases") ? (
          <ImportedCaseReviewPage
            status={importedCaseReviewStatus}
            importedCases={importedCases}
            onReview={(activityId) =>
              void reviewImportedCaseFromPage(activityId)
            }
          />
        ) : path.includes("/app/portfolios/demo/patient-feedback") ? (
          <PatientFeedbackPage
            status={patientFeedbackStatus}
            reports={patientFeedbackReports}
            invites={patientFeedbackInvites}
            notifications={notifications}
            workflowEvents={workflowEvents}
            inviteCount={patientFeedbackInvites.length}
            contacts={patientFeedbackContacts}
            selectedContactIndex={selectedPatientFeedbackContactIndex}
            onContactChange={setPatientFeedbackContacts}
            onAddContact={addPatientFeedbackContact}
            onRemoveContact={removePatientFeedbackContact}
            onSelectContactForUpdate={setSelectedPatientFeedbackContactIndex}
            onInvite={() => void invitePatientFeedbackFromPage()}
            onAddInvite={() =>
              void addPatientFeedbackInviteToOpenCycleFromPage()
            }
            onUpdateInvite={(inviteId) =>
              void updatePatientFeedbackInviteContactFromPage(inviteId)
            }
            onSubmit={() => void submitPatientFeedbackFromPage()}
            onCancel={() => void cancelPatientFeedbackFromPage()}
            onCancelInvite={(inviteId) =>
              void cancelPatientFeedbackInviteFromPage(inviteId)
            }
            onResend={(inviteId) =>
              void resendPatientFeedbackFromPage(inviteId)
            }
            onRetryResend={(inviteId) =>
              void retryPatientFeedbackResendFromPage(inviteId)
            }
          />
        ) : path.includes("/app/portfolios/demo/msf") ? (
          <MsfPage
            status={msfStatus}
            reports={msfReports}
            onRelease={() => void releaseMsfReportFromPage()}
          />
        ) : path.includes("/app/portfolios/demo/arcp/outcome") ? (
          <ArcpOutcomePage
            status={arcpStatus}
            outcomes={arcpOutcomes}
            onAcknowledge={() => void acknowledgeArcpOutcomeFromPage()}
          />
        ) : path.includes("/app/portfolios/demo/arcp/appeal") ? (
          <ArcpAppealPage
            status={arcpAppealStatus}
            appeals={arcpAppeals}
            onCreate={() => void createArcpAppealFromPage()}
          />
        ) : path.includes("/app/portfolios/demo/supervision") ? (
          <SupervisionPage
            status={supervisionStatus}
            reviewRequests={reviewRequests}
            reports={supervisorReports}
            relationships={supervisorRelationships}
            relationshipEvents={supervisorRelationshipEvents}
            pdpSummary={pdpReviewSummary}
            onRequestReview={() => void requestSupervisionReviewFromPage()}
            onSubmitReport={() => void submitSupervisorReportFromPage()}
            onNominateSupervisor={() => void nominateSupervisorFromPage()}
            onAcceptSupervisor={(relationshipId) =>
              void acceptSupervisorRelationshipFromPage(relationshipId)
            }
            onExtendSupervisor={(relationshipId) =>
              void extendSupervisorRelationshipFromPage(relationshipId)
            }
            onChangeSupervisorRole={(relationshipId) =>
              void changeSupervisorRoleFromPage(relationshipId)
            }
            onEndSupervisor={(relationshipId) =>
              void endSupervisorRelationshipFromPage(relationshipId)
            }
          />
        ) : path.includes("/app/portfolios/demo/training-time") ? (
          <TrainingTimePage
            status={trainingTimeStatus}
            state={trainingTimeState}
            onCreate={() => void createTrainingTimeRecordFromPage()}
          />
        ) : path.includes("/app/admin/exports") ? (
          <ExportPage
            status={exportStatus}
            jobs={exportJobs}
            auditEvents={exportAuditEvents}
            onRequestExport={() => void requestExportFromPage()}
            onRequestArcpPackExport={() => void requestArcpPackExportFromPage()}
            onRequestPortfolioZipExport={() =>
              void requestPortfolioZipExportFromPage()
            }
            onRequestCsvReportExport={() => void requestCsvReportExportFromPage()}
            onRequestAuditLogExport={() => void requestAuditLogExportFromPage()}
            onCompleteExport={(exportType) =>
              void completeExportFromPage(exportType)
            }
          />
        ) : path.includes("/app/admin/imports") ? (
          <ImportAdminPage
            status={importStatus}
            state={importAdminState}
            onRunImport={() => void runLegacyImportFromPage()}
            onRunFailedImport={() => void runFailedLegacyImportFromPage()}
            onUpdateMappingTemplate={() =>
              void updateImportMappingTemplateFromPage()
            }
            onUploadStagedImport={() => void uploadStagedLegacyImportFromPage()}
            onValidateStagedImport={() =>
              void validateStagedLegacyImportFromPage()
            }
            onCompleteStagedImport={() =>
              void completeStagedLegacyImportFromPage()
            }
            onRollbackImport={() => void rollbackLegacyImportFromPage()}
            onUpdateRetentionPolicy={() => void updateRetentionPolicyFromPage()}
            onReadOnly={() => void enableReadOnlyMigrationFromPage()}
          />
        ) : path.includes("/app/admin/migration") ? (
          <MigrationPage
            status={migrationStatus}
            state={importAdminState}
            onReadOnly={() => void enableReadOnlyMigrationFromMigrationPage()}
          />
        ) : path.includes("/app/admin/retention") ? (
          <RetentionPage
            status={retentionStatus}
            state={importAdminState}
            onUpdateRetentionPolicy={() =>
              void updateRetentionPolicyFromRetentionPage()
            }
          />
        ) : path.includes("/app/admin/archive-jobs") ? (
          <ArchiveJobsPage
            status={archiveJobStatus}
            jobs={archiveJobs}
            onCreate={() => void createArchiveJobFromPage()}
            onComplete={() => void completeArchiveJobFromPage()}
            onFail={() => void failArchiveJobFromPage()}
            onRetry={() => void retryArchiveJobFromPage()}
          />
        ) : path.includes("/app/admin/exams") ? (
          <ExamAdminPage
            status={examStatus}
            state={examAdminState}
            onImportExamResult={() => void importExamResultFromPage()}
          />
        ) : path.includes("/app/admin/mandatory-evidence") ? (
          <MandatoryEvidenceAdminPage
            status={mandatoryEvidenceStatus}
            state={mandatoryEvidenceState}
            onCreate={() => void createMandatoryEvidenceFromPage()}
          />
        ) : path.includes("/app/hospital/case-transfers") ? (
          <HospitalTransferPage
            status={hospitalStatus}
            dataSharingAgreements={dataSharingAgreements}
            importedCases={importedCases}
            mcpInvocations={mcpInvocations}
            syncRuns={integrationSyncRuns}
            onImportCase={() => void importHospitalCaseFromPage()}
            onRequestMcpApproval={() => void requestMcpApprovalFromPage()}
            onRunSync={() => void runHospitalSyncFromPage()}
          />
        ) : path.includes("/app/hospital/integration") ? (
          <HospitalIntegrationPage
            status={integrationStatus}
            integrationConnections={integrationConnections}
            dataSharingAgreements={dataSharingAgreements}
            externalIdentityLinks={externalIdentityLinks}
            serviceAccounts={integrationServiceAccounts}
            smartLaunchSessions={smartLaunchSessions}
            sourceResourceReferences={sourceResourceReferences}
            lmsAttendanceImports={lmsAttendanceImports}
            hrPlacementImports={hrPlacementImports}
            dashboardRows={[
              { label: "Imported cases", value: importedCases.length },
              {
                label: "LMS attendance imports",
                value: lmsAttendanceImports.length,
              },
              {
                label: "HR placement imports",
                value: hrPlacementImports.length,
              },
              { label: "MCP invocations", value: mcpInvocations.length },
              {
                label: "Integration sync runs",
                value: integrationSyncRuns.length,
              },
              {
                label: "Integration connections",
                value: integrationConnections.length,
              },
              {
                label: "Identity provider syncs",
                value: integrationSyncRuns.filter((run) => {
                  const connection = integrationConnections.find(
                    (item) => item.id === run.integrationConnectionId,
                  );
                  return (
                    connection?.connectionType === "identity_provider" &&
                    run.syncType === "users"
                  );
                }).length,
              },
              {
                label: "SMART launch sessions",
                value: smartLaunchSessions.length,
              },
              {
                label: "FHIR source references",
                value: sourceResourceReferences.length,
              },
              {
                label: "MCP approvals",
                value: mcpInvocations.filter(
                  (invocation) => invocation.humanApprovalRequired,
                ).length,
              },
              {
                label: "Hospital worklist rows",
                value: worklists.hospital.length,
              },
              { label: "Imported evidence", value: importedCases.length },
              {
                label: "Provenance-backed imports",
                value:
                  importedCases.length +
                  lmsAttendanceImports.length +
                  hrPlacementImports.length +
                  (importAdminState?.batches.length ?? 0),
              },
              {
                label: "Provenance-backed rows",
                value:
                  importedCases.length +
                  lmsAttendanceImports.length +
                  hrPlacementImports.length +
                  (importAdminState?.rows.length ?? 0),
              },
              {
                label: "Service accounts",
                value: integrationServiceAccounts.length,
              },
              {
                label: "External identity links",
                value: externalIdentityLinks.length,
              },
              {
                label: "Data sharing agreements",
                value: dataSharingAgreements.length,
              },
            ]}
            onCreateServiceAccount={() =>
              void createIntegrationServiceAccountFromPage()
            }
            onRotateServiceAccount={() =>
              void rotateIntegrationServiceAccountFromPage()
            }
            onCreateExternalIdentityLink={() =>
              void createExternalIdentityLinkFromPage()
            }
            onVerifyExternalIdentityLink={() =>
              void verifyExternalIdentityLinkFromPage()
            }
            onCreateIdentityProviderConnection={() =>
              void createIdentityProviderConnectionFromPage()
            }
            onLinkIdentityProvider={() => void linkIdentityProviderFromPage()}
            onSyncIdentityProvider={() => void syncIdentityProviderFromPage()}
            onCreateSmartConnection={() => void createSmartConnectionFromPage()}
            onStartSmartLaunch={() => void startSmartLaunchFromPage()}
            onCompleteSmartLaunch={() => void completeSmartLaunchFromPage()}
            onCaptureSmartSourceResource={() =>
              void captureSmartSourceResourceFromPage()
            }
            onCreateDataSharingAgreement={() =>
              void createDataSharingAgreementFromPage()
            }
            onCreateLmsDataSharingAgreement={() =>
              void createLmsDataSharingAgreementFromPage()
            }
            onImportLmsAttendance={() => void importLmsAttendanceFromPage()}
            onCreateHrDataSharingAgreement={() =>
              void createHrDataSharingAgreementFromPage()
            }
            onImportHrPlacement={() => void importHrPlacementFromPage()}
            onDisableDataSharingAgreement={() =>
              void disableDataSharingAgreementFromPage()
            }
            onExpireDataSharingAgreement={() =>
              void expireDataSharingAgreementFromPage()
            }
            onRenewDataSharingAgreement={() =>
              void renewDataSharingAgreementFromPage()
            }
          />
        ) : path.includes("/app/admin/ai-policy") ? (
          <AiPolicyGovernancePage
            status={aiPolicyStatus}
            governance={aiPolicyGovernance}
          />
        ) : path.includes("/app/admin/ai-usage") ? (
          <AiUsagePage
            status={aiStatus}
            usageLedger={aiUsageLedger}
            modelRuns={aiModelRuns}
            jobs={aiJobs}
          />
        ) : path.includes("/app/admin/prompt-versions") ? (
          <PromptVersionsPage
            status={aiPolicyStatus}
            governance={aiPolicyGovernance}
          />
        ) : path.includes("/app/admin/mcp") ? (
          <McpManagementPage
            status={mcpManagementStatus}
            clients={mcpClients}
            tools={mcpToolDefinitions}
            permissions={mcpToolPermissions}
            onCreateClient={() => void createMcpClientFromPage()}
            onCreateTool={() => void createMcpToolFromPage()}
            onGrantPermission={() => void grantMcpToolPermissionFromPage()}
            onDisableClient={(clientId) =>
              void disableMcpClientFromPage(clientId)
            }
            onDisableTool={(toolId) => void disableMcpToolFromPage(toolId)}
          />
        ) : path.includes("/app/integrations/governance-audit") ? (
          <IntegrationGovernanceAuditPage
            status={integrationGovernanceAuditStatus}
            audit={integrationGovernanceAudit}
          />
        ) : path.includes("/app/admin/ai") ? (
          <AiGovernancePage
            status={aiStatus}
            suggestions={aiSuggestions}
            jobs={aiJobs}
            modelRuns={aiModelRuns}
            usageLedger={aiUsageLedger}
            evidenceSummaries={aiEvidenceSummaries}
            redactionFindings={aiRedactionFindings}
            auditEvents={aiAuditEvents}
            auditReadEvents={aiAuditReadEvents}
            onRunRedactionScan={() => void runAiRedactionScanFromPage()}
            onReviewRedactionFinding={(status) =>
              void reviewAiRedactionFindingFromPage(status)
            }
            onCreateSuggestion={() => void createAiSuggestionFromPage()}
            onCreateEvidenceQualityFeedback={() =>
              void createAiEvidenceQualityFeedbackFromPage()
            }
            onCreatePortfolioGapSummary={() =>
              void createAiPortfolioGapSummaryFromPage()
            }
            onCreatePdpSuggestion={() => void createAiPdpSuggestionFromPage()}
            onCreateCertificateExtraction={() =>
              void createAiCertificateExtractionFromPage()
            }
            onCreateFormPrefill={() => void createAiFormPrefillFromPage()}
            onCreateCurriculumCrosswalk={() =>
              void createAiCurriculumCrosswalkFromPage()
            }
            onCreateAdminReporting={() => void createAiAdminReportingFromPage()}
            onCreateCaseLogDeidentification={() =>
              void createAiCaseLogDeidentificationFromPage()
            }
            onCreateSupervisorSummary={() =>
              void createAiSupervisorSummaryFromPage()
            }
            onCreateArcpSummary={() => void createAiArcpSummaryFromPage()}
            onAcceptSuggestion={() => void acceptPendingAiSuggestionFromPage()}
            onAcceptArcpSummaryAsNote={() =>
              void acceptAiArcpSummaryAsNoteFromPage()
            }
            onEditArcpSummary={() => void editAiArcpSummaryFromPage()}
            onRejectArcpSummary={() => void rejectAiArcpSummaryFromPage()}
          />
        ) : path.includes("/app/ai/oversight") ? (
          <GovernanceDashboard
            title="AI oversight"
            rows={[
              { label: "AI suggestions", value: aiSuggestions.length },
              {
                label: "Pending suggestions",
                value: aiSuggestions.filter(
                  (suggestion) => suggestion.status === "pending",
                ).length,
              },
              {
                label: "Accepted suggestions",
                value: aiSuggestions.filter(
                  (suggestion) => suggestion.status === "accepted",
                ).length,
              },
              { label: "Model runs", value: aiModelRuns.length },
              { label: "Usage ledger rows", value: aiUsageLedger.length },
              {
                label: "Evidence summaries",
                value: aiEvidenceSummaries.length,
              },
              { label: "AI audit events", value: aiAuditEvents.length },
              {
                label: "AI workflow events",
                value: worklists.admin.filter(
                  (row) => row.resourceType === "ai_suggestion",
                ).length,
              },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            testId="ai-oversight-dashboard"
          />
        ) : path.includes("/app/admin/operations") ? (
          <GovernanceDashboard
            title="Admin operations"
            rows={[
              { label: "Export jobs", value: exportJobs.length },
              { label: "Export audit events", value: exportAuditEvents.length },
              {
                label: "Import batches",
                value: importAdminState?.batches.length ?? 0,
              },
              {
                label: "Import rows",
                value: importAdminState?.rows.length ?? 0,
              },
              {
                label: "Exam results",
                value: examAdminState?.examResults.length ?? 0,
              },
              {
                label: "Mandatory evidence items",
                value:
                  mandatoryEvidenceState?.mandatoryEvidenceItems.length ?? 0,
              },
              {
                label: "Certificate records",
                value: mandatoryEvidenceState?.certificationRecords.length ?? 0,
              },
              { label: "AI suggestions", value: aiSuggestions.length },
              { label: "Imported cases", value: importedCases.length },
              { label: "MCP invocations", value: mcpInvocations.length },
            ]}
            testId="admin-operations-dashboard"
          />
        ) : path.includes("/app/admin/identity") ? (
          <IdentityGovernancePage
            status={identityGovernanceStatus}
            governance={identityGovernance}
            permissionAudit={identityPermissionAudit}
            onGrantAuditorRole={() => void grantAuditorRoleFromPage()}
            onAddTraineeCohortMembership={() =>
              void addTraineeCohortMembershipFromPage()
            }
            onLeaveCohortMembership={(membershipId) =>
              void leaveCohortMembershipFromPage(membershipId)
            }
            onCreateDelegation={() => void createIdentityDelegationFromPage()}
            onRevokeDelegation={(delegationId) =>
              void revokeIdentityDelegationFromPage(delegationId)
            }
            onRequestSupportAccess={() => void requestSupportAccessFromPage()}
            onApproveSupportAccess={(sessionId) =>
              void approveSupportAccessFromPage(sessionId)
            }
            onRevokeSupportAccess={(sessionId) =>
              void revokeSupportAccessFromPage(sessionId)
            }
          />
        ) : path.includes("/app/admin/organisations") ? (
          <OrganisationGovernancePage
            status={organisationGovernanceStatus}
            governance={organisationGovernance}
            onAddAuditorMembership={() =>
              void addAuditorOrganisationMembershipFromPage()
            }
            onEndMembership={(membershipId) =>
              void endOrganisationMembershipFromPage(membershipId)
            }
            onCreateSimulationTrainingSite={() =>
              void createSimulationTrainingSiteFromPage()
            }
            onCreateLiaisonDepartment={() =>
              void createLiaisonDepartmentFromPage()
            }
            onCreateCommunityPlacementCapacity={() =>
              void createCommunityPlacementCapacityFromPage()
            }
          />
        ) : path.includes("/app/trainee/dashboard") ? (
          <GovernanceDashboard
            title="Trainee dashboard"
            rows={[
              { label: "Portfolio evidence", value: runtimeState.activities },
              { label: "PDP items", value: pdpItems.length },
              { label: "WPBA requests", value: assessmentRequests.length },
              { label: "MSF reports", value: msfReports.length },
              { label: "ARCP outcomes", value: arcpOutcomes.length },
              {
                label: "Ready passports",
                value: compliancePassport?.readinessStatus === "ready" ? 1 : 0,
              },
              { label: "Notifications", value: notifications.length },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            testId="trainee-dashboard"
          />
        ) : path.includes("/app/portfolio-reporting") ? (
          <GovernanceDashboard
            title="Portfolio reporting"
            rows={[
              { label: "Portfolio evidence", value: runtimeState.activities },
              { label: "PDP items", value: pdpItems.length },
              { label: "WPBA requests", value: assessmentRequests.length },
              { label: "ESR reports", value: supervisorReports.length },
              { label: "MSF reports", value: msfReports.length },
              { label: "ARCP outcomes", value: arcpOutcomes.length },
              {
                label: "Ready passports",
                value: compliancePassport?.readinessStatus === "ready" ? 1 : 0,
              },
              {
                label: "Mandatory evidence items",
                value: compliancePassport?.mandatoryItems.length ?? 0,
              },
              {
                label: "Training time records",
                value:
                  compliancePassport?.trainingTime.length ??
                  trainingTimeState?.records.length ??
                  0,
              },
            ]}
            testId="portfolio-reporting-dashboard"
          />
        ) : path.includes("/app/dashboard-snapshots") ? (
          <DashboardSnapshotsPage
            status={dashboardSnapshotStatus}
            snapshots={dashboardSnapshots}
            onCreate={() => void createDashboardSnapshotFromPage()}
          />
        ) : path.includes("/app/placement/quality") ? (
          <GovernanceDashboard
            title="Placement quality"
            rows={[
              { label: "Portfolio evidence", value: runtimeState.activities },
              { label: "Review requests", value: reviewRequests.length },
              { label: "ESR reports", value: supervisorReports.length },
              { label: "MSF reports", value: msfReports.length },
              {
                label: "Patient feedback reports",
                value: patientFeedbackReports.length,
              },
              { label: "Action items", value: arcpActionItems.length },
              {
                label: "Open action items",
                value: arcpActionItems.filter((item) => item.status === "open")
                  .length,
              },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            testId="placement-quality-dashboard"
          />
        ) : path.includes("/app/feedback-reporting") ? (
          <GovernanceDashboard
            title="Feedback reporting"
            rows={[
              { label: "MSF reports", value: msfReports.length },
              {
                label: "Released MSF reports",
                value: msfReports.filter(
                  (report) => report.releaseStatus === "released_to_trainee",
                ).length,
              },
              {
                label: "Patient feedback reports",
                value: patientFeedbackReports.length,
              },
              {
                label: "Patient feedback invitations",
                value: patientFeedbackInvites.length,
              },
              {
                label: "Pending patient feedback invitations",
                value: patientFeedbackInvites.filter(
                  (invite) => invite.status !== "submitted",
                ).length,
              },
              {
                label: "Feedback reminder notifications",
                value: notifications.filter((notification) =>
                  notification.notificationType.startsWith("patient_feedback."),
                ).length,
              },
              {
                label: "Delivery workflow events",
                value: workflowEvents.filter(
                  (event) => event.workflowKey === "notification_delivery",
                ).length,
              },
            ]}
            testId="feedback-reporting-dashboard"
          />
        ) : path.includes("/app/assessment-reporting") ? (
          <GovernanceDashboard
            title="Assessment reporting"
            rows={[
              { label: "WPBA requests", value: assessmentRequests.length },
              {
                label: "Submitted requests",
                value: assessmentRequests.filter(
                  (request) => request.status === "submitted",
                ).length,
              },
              {
                label: "Pending requests",
                value: assessmentRequests.filter(
                  (request) => request.status !== "submitted",
                ).length,
              },
              { label: "Assessment evidence", value: runtimeState.activities },
              {
                label: "Assessment reminder notifications",
                value: notifications.filter(
                  (notification) =>
                    notification.notificationType === "assessment.reminder",
                ).length,
              },
              {
                label: "Assessor-facing worklist rows",
                value: assessmentRequests.length,
              },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            testId="assessment-reporting-dashboard"
          />
        ) : path.includes("/app/wpba-counts") ? (
          <GovernanceDashboard
            title="WPBA counts"
            rows={[
              { label: "WPBA requests", value: assessmentRequests.length },
              {
                label: "Submitted requests",
                value: assessmentRequests.filter(
                  (request) => request.status === "submitted",
                ).length,
              },
              {
                label: "Pending requests",
                value: assessmentRequests.filter(
                  (request) => request.status !== "submitted",
                ).length,
              },
              { label: "Assessment evidence", value: runtimeState.activities },
              {
                label: "Assessor-facing rows",
                value: assessmentRequests.length,
              },
              {
                label: "Assessment reminder notifications",
                value: notifications.filter(
                  (notification) =>
                    notification.notificationType === "assessment.reminder",
                ).length,
              },
              {
                label: "Supervisor worklist rows",
                value: worklists.supervisor.length,
              },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            testId="wpba-counts-dashboard"
          />
        ) : path.includes("/app/coverage-snapshots") ? (
          <CoverageSnapshotHistoryPage
            status={coverageSnapshotStatus}
            coverage={coverage}
            snapshots={coverageSnapshots}
            onGenerate={generateCoverageSnapshot}
          />
        ) : path.includes("/app/requirement-progress") ? (
          <RequirementProgressPage
            status={requirementProgressStatus}
            requirementSets={requirementSets}
            snapshots={requirementProgressSnapshots}
            onGenerate={generateRequirementProgressSnapshot}
          />
        ) : path.includes("/app/admin/form-builder") ? (
          <FormBuilderCataloguePage
            status={formBuilderStatus}
            templates={formTemplates}
            templateVersions={formTemplateVersions}
            sections={formSections}
            fields={formFields}
            options={formFieldOptions}
            calculationRules={formCalculationRules}
            assessmentTypes={assessmentTypes}
            assessmentTypeVersions={assessmentTypeVersions}
          />
        ) : path.includes("/app/curriculum-coverage") ? (
          <CoverageSnapshotsPage
            rows={[
              { label: "Portfolio evidence", value: runtimeState.activities },
              {
                label: "Mapped submitted activities",
                value: coverage.mappedSubmittedActivities,
              },
              {
                label: "Mapped curriculum nodes",
                value: Object.keys(coverage.curriculumNodeCounts).length,
              },
              { label: "PDP items", value: pdpItems.length },
              {
                label: "Coverage snapshots",
                value: coverageSnapshots.length,
              },
              {
                label: "Requirement progress snapshots",
                value: requirementProgressSnapshots.length,
              },
              {
                label: "Mandatory evidence items",
                value: compliancePassport?.mandatoryItems.length ?? 0,
              },
              {
                label: "Incomplete mandatory evidence items",
                value:
                  compliancePassport?.mandatoryItems.filter(
                    (item) => item.status !== "complete",
                  ).length ?? 0,
              },
              {
                label: "Ready passports",
                value: compliancePassport?.readinessStatus === "ready" ? 1 : 0,
              },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            status={coverageSnapshotStatus}
            snapshots={coverageSnapshots}
            onGenerate={generateCoverageSnapshot}
            requirementSets={requirementSets}
            requirementStatus={requirementProgressStatus}
            requirementSnapshots={requirementProgressSnapshots}
            onGenerateRequirementProgress={generateRequirementProgressSnapshot}
          />
        ) : path.includes("/app/readiness-reporting") ? (
          <GovernanceDashboard
            title="Readiness report"
            rows={[
              {
                label: "Ready passports",
                value: compliancePassport?.readinessStatus === "ready" ? 1 : 0,
              },
              {
                label: "Readiness blockers",
                value: arcpReadiness?.blockers.length ?? 0,
              },
              {
                label: "Readiness warnings",
                value: arcpReadiness?.warnings.length ?? 0,
              },
              {
                label: "Mandatory complete items",
                value:
                  arcpReadiness?.mandatoryComplete ??
                  compliancePassport?.mandatoryItems.filter(
                    (item) => item.status === "complete",
                  ).length ??
                  0,
              },
              {
                label: "Mandatory total items",
                value:
                  arcpReadiness?.mandatoryTotal ??
                  compliancePassport?.mandatoryItems.length ??
                  0,
              },
              {
                label: "Certificate records",
                value:
                  arcpReadiness?.certificateCount ??
                  compliancePassport?.certificates.length ??
                  0,
              },
              {
                label: "Exam results",
                value:
                  arcpReadiness?.examResultCount ??
                  compliancePassport?.examResults.length ??
                  0,
              },
              {
                label: "Training-time records",
                value:
                  arcpReadiness?.trainingTimeRecordCount ??
                  compliancePassport?.trainingTime.length ??
                  trainingTimeState?.records.length ??
                  0,
              },
            ]}
            testId="readiness-report-dashboard"
          />
        ) : path.includes("/app/certificate-expiry") ? (
          <GovernanceDashboard
            title="Certificate expiry"
            rows={[
              {
                label: "Certificate records",
                value: compliancePassport?.certificates.length ?? 0,
              },
              {
                label: "Certificates with expiry dates",
                value:
                  compliancePassport?.certificates.filter(
                    (certificate) => certificate.expiresAt,
                  ).length ?? 0,
              },
              {
                label: "Expired certificates",
                value:
                  compliancePassport?.certificates.filter(
                    (certificate) => certificate.status === "expired",
                  ).length ?? 0,
              },
              {
                label: "Verified certificates",
                value:
                  compliancePassport?.certificates.filter(
                    (certificate) => certificate.status === "verified",
                  ).length ?? 0,
              },
              {
                label: "Mandatory evidence items",
                value: compliancePassport?.mandatoryItems.length ?? 0,
              },
              {
                label: "Incomplete mandatory evidence items",
                value:
                  compliancePassport?.mandatoryItems.filter(
                    (item) => item.status !== "complete",
                  ).length ?? 0,
              },
              {
                label: "Certificate expiry reminders",
                value: notifications.filter(
                  (notification) =>
                    notification.notificationType === "certificate.expiry",
                ).length,
              },
              {
                label: "Ready passports",
                value: compliancePassport?.readinessStatus === "ready" ? 1 : 0,
              },
            ]}
            testId="certificate-expiry-dashboard"
          />
        ) : path.includes("/app/ltft-progression") ? (
          <GovernanceDashboard
            title="LTFT progression"
            rows={[
              {
                label: "Training-time records",
                value:
                  compliancePassport?.trainingTime.length ??
                  trainingTimeState?.records.length ??
                  0,
              },
              {
                label: "LTFT records",
                value:
                  compliancePassport?.trainingTime.filter(
                    (record) => record.recordType === "ltft",
                  ).length ??
                  trainingTimeState?.records.filter(
                    (record) => record.recordType === "ltft",
                  ).length ??
                  0,
              },
              {
                label: "Active records",
                value:
                  compliancePassport?.trainingTime.filter(
                    (record) => record.status === "active",
                  ).length ??
                  trainingTimeState?.records.filter(
                    (record) => record.status === "active",
                  ).length ??
                  0,
              },
              {
                label: "Approved records",
                value:
                  trainingTimeState?.records.filter(
                    (record) => record.status === "approved",
                  ).length ?? 0,
              },
              {
                label: "Ready passports",
                value: compliancePassport?.readinessStatus === "ready" ? 1 : 0,
              },
              {
                label: "Readiness blockers",
                value: arcpReadiness?.blockers.length ?? 0,
              },
              {
                label: "Readiness warnings",
                value: arcpReadiness?.warnings.length ?? 0,
              },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            testId="ltft-progression-dashboard"
          />
        ) : path.includes("/app/outcome-distribution") ? (
          <GovernanceDashboard
            title="Outcome distribution"
            rows={[
              { label: "ARCP events", value: arcpEvents.length },
              { label: "Outcomes", value: arcpOutcomes.length },
              {
                label: "Outcome 1 decisions",
                value: arcpOutcomes.filter(
                  (outcome) => outcome.outcomeCode === "1",
                ).length,
              },
              {
                label: "Signed outcome forms",
                value: arcpOutcomeForm?.signed ? 1 : 0,
              },
              {
                label: "Released outcome forms",
                value: arcpOutcomeForm?.released ? 1 : 0,
              },
              {
                label: "Acknowledged outcomes",
                value: arcpOutcomes.filter(
                  (outcome) => outcome.eventStatus === "acknowledged",
                ).length,
              },
              { label: "Appeals", value: arcpAppeals.length },
              {
                label: "Follow-up action items",
                value: arcpActionItems.length,
              },
            ]}
            testId="outcome-distribution-dashboard"
          />
        ) : path.includes("/app/appeals-follow-up") ? (
          <GovernanceDashboard
            title="Appeals follow-up"
            rows={[
              { label: "Appeals", value: arcpAppeals.length },
              {
                label: "Submitted appeals",
                value: arcpAppeals.filter(
                  (appeal) => appeal.status === "submitted",
                ).length,
              },
              {
                label: "Resolved appeals",
                value: arcpAppeals.filter((appeal) => appeal.resolvedAt).length,
              },
              { label: "Action items", value: arcpActionItems.length },
              {
                label: "Open action items",
                value: arcpActionItems.filter((item) => item.status === "open")
                  .length,
              },
              {
                label: "Completed action items",
                value: arcpActionItems.filter(
                  (item) => item.status === "complete",
                ).length,
              },
              { label: "ARCP outcomes", value: arcpOutcomes.length },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            testId="appeals-follow-up-dashboard"
          />
        ) : path.includes("/app/supervisor-workload") ? (
          <GovernanceDashboard
            title="Supervisor workload"
            rows={[
              { label: "Review requests", value: reviewRequests.length },
              { label: "ESR reports", value: supervisorReports.length },
              {
                label: "Supervisor worklist rows",
                value: worklists.supervisor.length,
              },
              { label: "WPBA requests", value: assessmentRequests.length },
              { label: "MSF reports", value: msfReports.length },
              {
                label: "Open workflow tasks",
                value: tasks.filter((task) => task.status === "open").length,
              },
              {
                label: "Completed workflow tasks",
                value: tasks.filter((task) => task.status === "done").length,
              },
              {
                label: "Supervisor notifications",
                value: notifications.length,
              },
            ]}
            testId="supervisor-workload-dashboard"
          />
        ) : path.includes("/app/data-access-audit") ? (
          <>
            <GovernanceDashboard
              title="Access audit"
              rows={[
                {
                  label: "Export audit events",
                  value: exportAuditEvents.length,
                },
                { label: "AI audit events", value: aiAuditEvents.length },
                { label: "Security events", value: securityEvents.length },
                { label: "Workflow events", value: workflowEvents.length },
                {
                  label: "Notification delivery events",
                  value: workflowEvents.filter(
                    (event) => event.workflowKey === "notification_delivery",
                  ).length,
                },
                {
                  label: "Imported case provenance",
                  value: importedCases.length,
                },
                { label: "MCP invocations", value: mcpInvocations.length },
                {
                  label: "Import batches",
                  value: importAdminState?.batches.length ?? 0,
                },
                {
                  label: "Import rows",
                  value: importAdminState?.rows.length ?? 0,
                },
              ]}
              testId="data-access-audit-dashboard"
            />
            <section className="grid">
              <section className="panel" aria-label="Security events">
                <h2>Security events</h2>
                {securityEvents.length === 0 ? (
                  <p className="muted">No security events recorded.</p>
                ) : (
                  <ol data-testid="security-event-list">
                    {securityEvents.map((event) => (
                      <li key={event.id}>
                        <span>
                          {event.eventType} · {event.severity}
                        </span>
                        <strong>{event.userId ?? "system"}</strong>
                        <small>
                          {event.occurredAt} · client{" "}
                          {event.ipAddress ?? "unknown"} ·{" "}
                          {String(event.metadata.source ?? "security")}
                        </small>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </section>
          </>
        ) : path.includes("/app/missing-supervision-feedback") ? (
          <GovernanceDashboard
            title="Missing requirements"
            rows={[
              { label: "Review requests", value: reviewRequests.length },
              { label: "ESR reports", value: supervisorReports.length },
              {
                label: "Missing ESR reports",
                value: Math.max(
                  0,
                  reviewRequests.length - supervisorReports.length,
                ),
              },
              { label: "MSF reports", value: msfReports.length },
              {
                label: "Missing MSF reports",
                value: msfReports.length === 0 ? 1 : 0,
              },
              {
                label: "Patient feedback reports",
                value: patientFeedbackReports.length,
              },
              {
                label: "Missing patient feedback reports",
                value: patientFeedbackReports.length === 0 ? 1 : 0,
              },
              {
                label: "Readiness warnings",
                value: arcpReadiness?.warnings.length ?? 0,
              },
            ]}
            testId="missing-supervision-feedback-dashboard"
          />
        ) : path.includes("/app/college/governance") ? (
          <GovernanceDashboard
            title="College governance"
            rows={[
              { label: "Portfolio evidence", value: runtimeState.activities },
              {
                label: "WPBA requests",
                value: runtimeState.assessmentRequests,
              },
              { label: "ESR reports", value: runtimeState.supervisorReports },
              { label: "MSF reports", value: runtimeState.msfReports },
              { label: "ARCP outcomes", value: runtimeState.arcpEvents },
              { label: "Export jobs", value: runtimeState.exportJobs },
              { label: "AI suggestions", value: runtimeState.aiSuggestions },
              { label: "Imported cases", value: runtimeState.importedCases },
              { label: "MCP approvals", value: runtimeState.mcpInvocations },
            ]}
            testId="college-governance-dashboard"
          />
        ) : path.includes("/app/organisation/snapshots") ? (
          <OrganisationDashboardSnapshotsPage
            status={organisationDashboardSnapshotStatus}
            snapshots={organisationDashboardSnapshots}
            onCreate={() => void createOrganisationDashboardSnapshotFromPage()}
          />
        ) : path.includes("/app/deanery/training") ? (
          <GovernanceDashboard
            title="Deanery training"
            rows={[
              { label: "Review requests", value: reviewRequests.length },
              { label: "ESR reports", value: supervisorReports.length },
              { label: "ARCP events", value: arcpEvents.length },
              { label: "ARCP checks", value: arcpPreparationChecks.length },
              { label: "Appeals", value: arcpAppeals.length },
              { label: "Action items", value: arcpActionItems.length },
              { label: "Profile prompts", value: arcpProfilePrompts.length },
              { label: "Reminder notifications", value: notifications.length },
              { label: "Tasks", value: tasks.length },
            ]}
            testId="deanery-training-dashboard"
          />
        ) : path.includes("/app/programme/director") ? (
          <GovernanceDashboard
            title="Programme director"
            rows={[
              { label: "Portfolio evidence", value: runtimeState.activities },
              { label: "WPBA requests", value: assessmentRequests.length },
              { label: "Supervision reviews", value: reviewRequests.length },
              { label: "ESR reports", value: supervisorReports.length },
              { label: "MSF reports", value: msfReports.length },
              { label: "ARCP events", value: arcpEvents.length },
              {
                label: "ARCP readiness checks",
                value: arcpPreparationChecks.length,
              },
              { label: "Action items", value: arcpActionItems.length },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            testId="programme-director-dashboard"
          />
        ) : path.includes("/app/programme/outcomes") ? (
          <GovernanceDashboard
            title="Programme outcomes"
            rows={[
              { label: "ARCP events", value: arcpEvents.length },
              { label: "Outcomes", value: arcpOutcomes.length },
              {
                label: "Signed outcome forms",
                value: arcpOutcomeForm?.signed ? 1 : 0,
              },
              {
                label: "Released outcome forms",
                value: arcpOutcomeForm?.released ? 1 : 0,
              },
              { label: "Appeals", value: arcpAppeals.length },
              { label: "Action items", value: arcpActionItems.length },
              {
                label: "Preparation checks",
                value: arcpPreparationChecks.length,
              },
              {
                label: "Readiness blockers",
                value: arcpReadiness?.blockers.length ?? 0,
              },
              {
                label: "Readiness warnings",
                value: arcpReadiness?.warnings.length ?? 0,
              },
              { label: "Follow-up tasks", value: tasks.length },
            ]}
            testId="programme-outcomes-dashboard"
          />
        ) : path.includes("/app/programme/snapshots") ? (
          <ProgrammeDashboardSnapshotsPage
            status={programmeDashboardSnapshotStatus}
            snapshots={programmeDashboardSnapshots}
            onCreate={() => void createProgrammeDashboardSnapshotFromPage()}
          />
        ) : path.includes("/app/supervisor/dashboard") ? (
          <GovernanceDashboard
            title="Supervisor dashboard"
            rows={[
              { label: "WPBA requests", value: assessmentRequests.length },
              { label: "Review requests", value: reviewRequests.length },
              { label: "ESR reports", value: supervisorReports.length },
              { label: "MSF reports", value: msfReports.length },
              { label: "Portfolio evidence", value: runtimeState.activities },
              {
                label: "Supervisor worklist rows",
                value: worklists.supervisor.length,
              },
              { label: "Workflow tasks", value: tasks.length },
              { label: "Notifications", value: notifications.length },
            ]}
            testId="supervisor-dashboard"
          />
        ) : path.includes("/app/assessor/dashboard") ? (
          <GovernanceDashboard
            title="Assessor dashboard"
            rows={[
              { label: "WPBA requests", value: assessmentRequests.length },
              {
                label: "Submitted requests",
                value: assessmentRequests.filter(
                  (request) => request.status === "submitted",
                ).length,
              },
              {
                label: "Pending requests",
                value: assessmentRequests.filter(
                  (request) => request.status !== "submitted",
                ).length,
              },
              { label: "Supervisor reports", value: supervisorReports.length },
              { label: "Portfolio evidence", value: runtimeState.activities },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            testId="assessor-dashboard"
          />
        ) : path.includes("/app/auditor/dashboard") ? (
          <GovernanceDashboard
            title="Auditor dashboard"
            rows={[
              { label: "Workflow events", value: workflowEvents.length },
              { label: "Export audit events", value: exportAuditEvents.length },
              { label: "AI audit events", value: aiAuditEvents.length },
              {
                label: "Notification delivery events",
                value: workflowEvents.filter(
                  (event) => event.workflowKey === "notification_delivery",
                ).length,
              },
              { label: "Workflow rules", value: workflowRules.length },
              { label: "Workflow tasks", value: tasks.length },
            ]}
            testId="auditor-dashboard"
          />
        ) : path.includes("/app/auditor/lineage") ? (
          <GovernanceDashboard
            title="Data lineage"
            rows={[
              {
                label: "Imported case provenance",
                value: importedCases.length,
              },
              { label: "Export audit events", value: exportAuditEvents.length },
              {
                label: "Import batches",
                value: importAdminState?.batches.length ?? 0,
              },
              {
                label: "Import rows",
                value: importAdminState?.rows.length ?? 0,
              },
              { label: "AI audit events", value: aiAuditEvents.length },
              {
                label: "Accepted AI suggestions",
                value: aiSuggestions.filter(
                  (suggestion) => suggestion.status === "accepted",
                ).length,
              },
              { label: "MCP invocations", value: mcpInvocations.length },
              { label: "Workflow events", value: workflowEvents.length },
            ]}
            testId="data-lineage-dashboard"
          />
        ) : path.includes("/app/revalidation/dashboard") ? (
          <GovernanceDashboard
            title="Revalidation dashboard"
            rows={[
              {
                label: "Ready passports",
                value: compliancePassport?.readinessStatus === "ready" ? 1 : 0,
              },
              {
                label: "Mandatory evidence items",
                value: compliancePassport?.mandatoryItems.length ?? 0,
              },
              {
                label: "Exam results",
                value: compliancePassport?.examResults.length ?? 0,
              },
              {
                label: "Training time records",
                value:
                  compliancePassport?.trainingTime.length ??
                  trainingTimeState?.records.length ??
                  0,
              },
              {
                label: "ARCP blockers",
                value: arcpReadiness?.blockers.length ?? 0,
              },
              {
                label: "ARCP warnings",
                value: arcpReadiness?.warnings.length ?? 0,
              },
              { label: "MSF reports", value: msfReports.length },
              {
                label: "Patient feedback reports",
                value: patientFeedbackReports.length,
              },
              {
                label: "Outstanding feedback invites",
                value: patientFeedbackInvites.length,
              },
            ]}
            testId="revalidation-dashboard"
          />
        ) : path.includes("/app/admin/notifications") ? (
          <AdminNotificationsPage
            status={adminNotificationStatus}
            notifications={adminNotifications}
            events={workflowEvents}
            onDeliver={() => void deliverDueNotificationsFromPage()}
            onRead={() => void markFirstAdminNotificationReadFromPage()}
            onRetry={() => void retryFailedAdminNotificationFromPage()}
          />
        ) : path.includes("/app/notification-operations") ? (
          <GovernanceDashboard
            title="Notification operations"
            rows={[
              { label: "Trainee notifications", value: notifications.length },
              {
                label: "Admin notifications",
                value: adminNotifications.length,
              },
              { label: "Templates", value: notificationTemplates.length },
              {
                label: "Trainee preferences",
                value: notificationPreferences.length,
              },
              {
                label: "Admin preferences",
                value: adminNotificationPreferences.length,
              },
              {
                label: "Delivery workflow events",
                value: workflowEvents.filter(
                  (event) => event.workflowKey === "notification_delivery",
                ).length,
              },
              { label: "Workflow rules", value: workflowRules.length },
            ]}
            testId="notification-operations-dashboard"
          />
        ) : path.includes("/app/admin/notification-templates") ? (
          <AdminNotificationTemplatesPage
            status={notificationTemplateStatus}
            templates={notificationTemplates}
            onSave={(template) =>
              void saveNotificationTemplateFromPage(template)
            }
          />
        ) : path.includes("/app/admin/notification-preferences") ? (
          <AdminNotificationPreferencesPage
            status={notificationPreferenceStatus}
            preferences={adminNotificationPreferences}
            onSmsDigest={() => void setAdminEscalationSmsDigestPreference()}
          />
        ) : path.includes("/app/notifications") ? (
          <NotificationsPage
            status={notificationStatus}
            notifications={notifications}
            templates={notificationTemplates}
            onCreate={() => void createArcpPromptNotificationsFromPage()}
            onDeliver={() => void deliverDueNotificationsFromPage()}
            onRead={() => void markFirstNotificationReadFromPage()}
          />
        ) : path.includes("/app/notification-preferences") ? (
          <NotificationPreferencesPage
            status={notificationPreferenceStatus}
            preferences={notificationPreferences}
            onDisable={() => void setArcpPromptInAppPreference(false)}
            onEnable={() => void setArcpPromptInAppPreference(true)}
            onSmsDigest={() => void setArcpPromptSmsDigestPreference()}
          />
        ) : path.includes("/app/reminders") ? (
          <ReminderGenerationPage
            status={reminderStatus}
            notifications={notifications}
            onGenerate={() => void generateReminderNotificationsFromPage()}
          />
        ) : path.includes("/app/tasks") ? (
          <TaskCentrePage
            status={taskStatus}
            tasks={tasks}
            events={workflowEvents}
            rules={workflowRules}
            onCreate={() => void createReminderTasksFromPage()}
            onComplete={() => void completeFirstTaskFromPage()}
          />
        ) : path.includes("/app/workflow-operations") ? (
          <GovernanceDashboard
            title="Workflow operations"
            rows={[
              { label: "Tasks", value: tasks.length },
              {
                label: "Open tasks",
                value: tasks.filter((task) => task.status === "open").length,
              },
              {
                label: "Done tasks",
                value: tasks.filter((task) => task.status === "done").length,
              },
              { label: "Workflow events", value: workflowEvents.length },
              { label: "Workflow rules", value: workflowRules.length },
              {
                label: "Notification delivery events",
                value: workflowEvents.filter(
                  (event) => event.workflowKey === "notification_delivery",
                ).length,
              },
              { label: "Trainee notifications", value: notifications.length },
              {
                label: "Admin notifications",
                value: adminNotifications.length,
              },
            ]}
            testId="workflow-operations-dashboard"
          />
        ) : path.includes("/app/portfolios/demo/compliance") ? (
          <CompliancePassportPage
            status={complianceStatus}
            passport={compliancePassport}
            onRefresh={() => void refreshCompliancePassportFromPage()}
          />
        ) : path.includes("/app/arcp/reviewer-overview") ? (
          <GovernanceDashboard
            title="ARCP overview"
            rows={[
              { label: "ARCP events", value: arcpEvents.length },
              {
                label: "Reviewer assignments",
                value: arcpReviewerAssignments.length,
              },
              { label: "Access windows", value: arcpAccessWindows.length },
              {
                label: "Preparation checks",
                value: arcpPreparationChecks.length,
              },
              {
                label: "Evidence packages",
                value: arcpEvidencePackage ? 1 : 0,
              },
              { label: "Reviewer notes", value: arcpReviewerNotes.length },
              { label: "Outcome forms", value: arcpOutcomeForm ? 1 : 0 },
              { label: "Outcomes", value: arcpOutcomes.length },
              { label: "Action items", value: arcpActionItems.length },
              { label: "Appeals", value: arcpAppeals.length },
            ]}
            testId="arcp-reviewer-overview-dashboard"
          />
        ) : path.includes("/app/arcp/readiness") ? (
          <ArcpReadinessPage
            status={arcpReadinessStatus}
            readiness={arcpReadiness}
            onRefresh={() => void refreshArcpReadinessFromPage()}
          />
        ) : path.includes("/app/arcp/outcome-form") ? (
          <ArcpOutcomeFormPage
            status={arcpOutcomeFormStatus}
            outcomeForm={arcpOutcomeForm}
            onRefresh={() => void refreshArcpOutcomeFormFromPage()}
            onSubmit={() => void submitArcpOutcomeFormFromPage()}
            onSign={() => void signArcpOutcomeFormFromPage()}
            onRelease={() => void releaseArcpOutcomeFormFromPage()}
          />
        ) : path.includes("/app/arcp/evidence-package") ? (
          <ArcpEvidencePackagePage
            status={arcpPackageStatus}
            evidencePackage={arcpEvidencePackage}
            pdpSummary={pdpReviewSummary}
            onRefresh={() => void refreshArcpEvidencePackageFromPage()}
          />
        ) : path.includes("/app/arcp/reviewer-notes") ? (
          <ArcpReviewerNotesPage
            status={arcpNotesStatus}
            notes={arcpReviewerNotes}
            onCreate={() => void createArcpReviewerNoteFromPage()}
          />
        ) : path.includes("/app/arcp/action-items") ? (
          <ArcpActionItemsPage
            status={arcpActionItemStatus}
            actionItems={arcpActionItems}
            onCreate={() => void createArcpActionItemFromPage()}
            onComplete={() => void completeArcpActionItemFromPage()}
          />
        ) : path.includes("/app/arcp/profile-prompts") ? (
          <ArcpProfilePromptsPage
            status={arcpProfilePromptStatus}
            prompts={arcpProfilePrompts}
            onCreate={() => void createArcpProfilePromptsFromPage()}
            onComplete={() => void completeArcpProfilePromptFromPage()}
          />
        ) : path.includes("/app/admin/arcp/appeals") ? (
          <ArcpAppealReviewPage
            status={arcpAppealStatus}
            appeals={arcpAppeals}
            onResolve={() => void resolveArcpAppealFromPage()}
          />
        ) : path.includes("/app/admin/arcp/schedule") ? (
          <ArcpSchedulePage
            status={arcpScheduleStatus}
            events={arcpEvents}
            onSchedule={() => void scheduleArcpEventFromPage()}
          />
        ) : path.includes("/app/admin/arcp/assignments") ? (
          <ArcpAssignmentsPage
            status={arcpAssignmentStatus}
            assignments={arcpReviewerAssignments}
            onAssign={() => void assignArcpReviewerFromPage()}
          />
        ) : path.includes("/app/admin/arcp/access-windows") ? (
          <ArcpAccessWindowsPage
            status={arcpAccessWindowStatus}
            windows={arcpAccessWindows}
            onGrant={() => void grantArcpAccessWindowFromPage()}
            onRevoke={() => void revokeArcpAccessWindowFromPage()}
          />
        ) : path.includes("/app/arcp/preparation-checks") ? (
          <ArcpPreparationChecksPage
            status={arcpPreparationStatus}
            checks={arcpPreparationChecks}
            onGenerate={() => void generateArcpPreparationChecksFromPage()}
          />
        ) : path.includes("/app/portfolios/demo/assessments/form-mappings") ? (
          <FormCurriculumMappingsPage
            status={assessmentStatus}
            requests={assessmentRequests}
            mappings={formCurriculumMappings}
            onAddMapping={(formSubmissionId) =>
              void addFormCurriculumMapping(formSubmissionId)
            }
          />
        ) : path.includes("/app/portfolios/demo/assessments") ? (
          <AssessmentPage
            assessorEmail={assessorEmail}
            assessmentStatus={assessmentStatus}
            requests={assessmentRequests}
            formCurriculumMappings={formCurriculumMappings}
            canSubmitExternal={externalAssessment !== null}
            onAssessorEmailChange={setAssessorEmail}
            onRequest={() => void requestAssessment()}
            onSubmitExternal={() => void submitExternalAssessmentForm()}
            onAddFormCurriculumMapping={(formSubmissionId) =>
              void addFormCurriculumMapping(formSubmissionId)
            }
          />
        ) : path.includes("/app/portfolios/demo/activities/ai-check") ? (
          <ActivityAiCheckPage
            status={aiStatus}
            activities={activities}
            redactionFindings={aiRedactionFindings}
            onRunRedactionScan={() => void runAiRedactionScanFromPage()}
            onReviewRedactionFinding={(status) =>
              void reviewAiRedactionFindingFromPage(status)
            }
          />
        ) : path.includes("/app/portfolios/demo/activities/revisions") ? (
          <ActivityRevisionHistoryPage
            status={evidenceStatus}
            activities={activities}
            revisions={activityRevisions}
            onRecordCorrection={(activityId) =>
              void recordActivityAdminCorrection(activityId)
            }
          />
        ) : path.includes("/app/portfolios/demo/activities/mappings") ? (
          <ActivityCurriculumMappingsPage
            status={evidenceStatus}
            activities={activities}
            mappings={activityCurriculumMappings}
            onAddMapping={(activityId) =>
              void addActivityCurriculumMapping(activityId)
            }
          />
        ) : path.includes(
            "/app/portfolios/demo/activities/suggested-mappings",
          ) ? (
          <ActivitySuggestedMappingsPage
            status={aiStatus}
            activities={activities}
            suggestions={aiSuggestions}
            onCreateSuggestion={() => void createAiSuggestionFromPage()}
            onAcceptSuggestion={() => void acceptPendingAiSuggestionFromPage()}
          />
        ) : path.includes("/app/portfolios/demo/pdp/mappings") ? (
          <PdpCurriculumMappingsPage
            status={pdpStatus}
            items={pdpItems}
            mappings={pdpCurriculumMappings}
            onAddMapping={() => void addPdpCurriculumMappingFromPage()}
          />
        ) : path.includes("/app/supervisor") ? (
          <RolePage
            {...rolePages.supervisor}
            role="supervisor"
            queueItems={roleQueue("supervisor", runtimeState)}
            worklistRows={worklists.supervisor}
            runningWorkflow={runningWorkflow}
            results={workflowResults}
            onRun={runWorkflow}
          />
        ) : path.includes("/app/arcp/reviewer") ? (
          <RolePage
            {...rolePages.reviewer}
            role="reviewer"
            queueItems={roleQueue("reviewer", runtimeState)}
            worklistRows={worklists.reviewer}
            runningWorkflow={runningWorkflow}
            results={workflowResults}
            onRun={runWorkflow}
          />
        ) : path.includes("/app/admin") ? (
          <RolePage
            {...rolePages.admin}
            role="admin"
            queueItems={roleQueue("admin", runtimeState)}
            worklistRows={worklists.admin}
            runningWorkflow={runningWorkflow}
            results={workflowResults}
            onRun={runWorkflow}
          />
        ) : path.includes("/app/hospital") ? (
          <RolePage
            {...rolePages.hospital}
            role="hospital"
            queueItems={roleQueue("hospital", runtimeState)}
            worklistRows={worklists.hospital}
            runningWorkflow={runningWorkflow}
            results={workflowResults}
            onRun={runWorkflow}
          />
        ) : (
          <section className="grid">
            <form
              className="panel form"
              aria-label="Add portfolio evidence"
              onSubmit={(event) => {
                event.preventDefault();
                void submitEvidence();
              }}
            >
              <h2>Add evidence</h2>
              <label>
                Activity type
                <select
                  value={activityType}
                  onChange={(event) => {
                    const nextType = event.target
                      .value as ActivityTypeOptionValue;
                    setActivityType(nextType);
                    setActivityContextDetail(
                      defaultActivityContextDetail(nextType),
                    );
                  }}
                >
                  {activityTypeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Visibility
                <select
                  aria-label="Activity visibility"
                  value={activityVisibility}
                  onChange={(event) =>
                    setActivityVisibility(event.target.value)
                  }
                >
                  {activityVisibilityOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Title
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
              </label>
              <label>
                Summary
                <textarea
                  value={summary}
                  onChange={(event) => setSummary(event.target.value)}
                />
              </label>
              <label>
                {
                  activityContextLabels[activityType as ActivityTypeOptionValue]
                    .date
                }
                <input
                  type="date"
                  value={activityContextDate}
                  onChange={(event) =>
                    setActivityContextDate(event.target.value)
                  }
                />
              </label>
              <label>
                {
                  activityContextLabels[activityType as ActivityTypeOptionValue]
                    .detail
                }
                <input
                  value={activityContextDetail}
                  onChange={(event) =>
                    setActivityContextDetail(event.target.value)
                  }
                />
              </label>
              {activityType === "case_log" ? (
                <>
                  <label>
                    Case date precision
                    <select
                      aria-label="Case date precision"
                      value={caseLogDatePrecision}
                      onChange={(event) =>
                        setCaseLogDatePrecision(event.target.value)
                      }
                    >
                      {caseLogDatePrecisionOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Specialty
                    <input
                      value={caseLogSpecialty}
                      onChange={(event) =>
                        setCaseLogSpecialty(event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Patient age band
                    <input
                      value={caseLogPatientAgeBand}
                      onChange={(event) =>
                        setCaseLogPatientAgeBand(event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Diagnosis category
                    <input
                      value={caseLogDiagnosisCategory}
                      onChange={(event) =>
                        setCaseLogDiagnosisCategory(event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Procedure category
                    <input
                      value={caseLogProcedureCategory}
                      onChange={(event) =>
                        setCaseLogProcedureCategory(event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Trainee role
                    <select
                      aria-label="Trainee role"
                      value={caseLogTraineeRole}
                      onChange={(event) =>
                        setCaseLogTraineeRole(event.target.value)
                      }
                    >
                      {caseLogTraineeRoleOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={caseLogDeidentifiedConfirmed}
                      onChange={(event) =>
                        setCaseLogDeidentifiedConfirmed(event.target.checked)
                      }
                    />
                    De-identified confirmed
                  </label>
                </>
              ) : null}
              <button
                type="submit"
                disabled={
                  evidenceStatus === "Saving evidence..." ||
                  evidenceTitleMissing
                }
              >
                Submit activity
              </button>
              {evidenceTitleMissing ? (
                <p className="muted">Evidence title is required.</p>
              ) : null}
              <p className="muted" data-testid="evidence-api-status">
                {evidenceStatus}
              </p>
            </form>

            <section className="panel" aria-label="Timeline">
              <h2>Timeline</h2>
              <div className="filter-grid" data-testid="timeline-filters">
                <label>
                  Type
                  <select
                    aria-label="Timeline type filter"
                    value={timelineFilters.activityType}
                    onChange={(event) =>
                      setTimelineFilters((current) => ({
                        ...current,
                        activityType: event.target.value,
                      }))
                    }
                  >
                    <option value="">All types</option>
                    {timelineActivityTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Visibility
                  <select
                    aria-label="Timeline visibility filter"
                    value={timelineFilters.visibility}
                    onChange={(event) =>
                      setTimelineFilters((current) => ({
                        ...current,
                        visibility: event.target.value,
                      }))
                    }
                  >
                    <option value="">All visibility</option>
                    {timelineVisibilities.map((visibility) => (
                      <option key={visibility} value={visibility}>
                        {visibility}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Status
                  <select
                    aria-label="Timeline status filter"
                    value={timelineFilters.status}
                    onChange={(event) =>
                      setTimelineFilters((current) => ({
                        ...current,
                        status: event.target.value,
                      }))
                    }
                  >
                    <option value="">All statuses</option>
                    {timelineStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Curriculum
                  <select
                    aria-label="Timeline curriculum filter"
                    value={timelineFilters.curriculumNodeId}
                    onChange={(event) =>
                      setTimelineFilters((current) => ({
                        ...current,
                        curriculumNodeId: event.target.value,
                      }))
                    }
                  >
                    <option value="">All curriculum</option>
                    {timelineCurriculumNodeIds.map((nodeId) => (
                      <option key={nodeId} value={nodeId}>
                        {nodeId}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Tag or folder
                  <input
                    aria-label="Timeline tag or folder filter"
                    value={timelineFilters.search}
                    onChange={(event) =>
                      setTimelineFilters((current) => ({
                        ...current,
                        search: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  From
                  <input
                    aria-label="Timeline from date filter"
                    type="date"
                    value={timelineFilters.dateFrom}
                    onChange={(event) =>
                      setTimelineFilters((current) => ({
                        ...current,
                        dateFrom: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  To
                  <input
                    aria-label="Timeline to date filter"
                    type="date"
                    value={timelineFilters.dateTo}
                    onChange={(event) =>
                      setTimelineFilters((current) => ({
                        ...current,
                        dateTo: event.target.value,
                      }))
                    }
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setTimelineFilters({
                      activityType: "",
                      visibility: "",
                      status: "",
                      curriculumNodeId: "",
                      search: "",
                      dateFrom: "",
                      dateTo: "",
                    })
                  }
                >
                  Clear filters
                </button>
              </div>
              {timeline.activityRows.length === 0 ? (
                <p className="muted" data-testid="activity-empty-state">
                  No matching evidence.
                </p>
              ) : (
                <>
                  <label>
                    Activity comment
                    <textarea
                      value={activityCommentText}
                      onChange={(event) =>
                        setActivityCommentText(event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Activity flag
                    <input
                      value={activityFlagType}
                      onChange={(event) =>
                        setActivityFlagType(event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Activity link type
                    <select
                      aria-label="Activity link type"
                      value={activityLinkType}
                      onChange={(event) =>
                        setActivityLinkType(event.target.value)
                      }
                    >
                      <option value="follow_up">follow_up</option>
                      <option value="supports">supports</option>
                      <option value="references">references</option>
                      <option value="correction">correction</option>
                      <option value="replaces">replaces</option>
                      <option value="generated_from">generated_from</option>
                    </select>
                  </label>
                  <label>
                    Activity tag
                    <input
                      value={activityTagName}
                      onChange={(event) =>
                        setActivityTagName(event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Attachment filename
                    <input
                      value={activityAttachmentFilename}
                      onChange={(event) =>
                        setActivityAttachmentFilename(event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Attachment file
                    <input
                      type="file"
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        setActivityAttachmentFile(file);
                        if (file) setActivityAttachmentFilename(file.name);
                      }}
                    />
                  </label>
                  <label>
                    Attachment content
                    <textarea
                      value={activityAttachmentContent}
                      onChange={(event) =>
                        setActivityAttachmentContent(event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Attachment storage provider
                    <select
                      value={activityAttachmentStorageProvider}
                      onChange={(event) =>
                        setActivityAttachmentStorageProvider(event.target.value)
                      }
                    >
                      <option value="runtime">runtime</option>
                      <option value="s3">s3</option>
                      <option value="gcs">gcs</option>
                      <option value="azure_blob">azure_blob</option>
                    </select>
                  </label>
                  <label>
                    Attachment storage bucket
                    <input
                      value={activityAttachmentStorageBucket}
                      onChange={(event) =>
                        setActivityAttachmentStorageBucket(event.target.value)
                      }
                    />
                  </label>
                  <ol data-testid="activity-list">
                    {timeline.activityRows.map((activity) => {
                      const provenance = provenanceRecords.find(
                        (record) =>
                          record.targetResourceType === "activity" &&
                          record.targetResourceId === activity.id,
                      );

                      return (
                        <li key={activity.id}>
                          <span>{activity.title}</span>
                          <small>
                            {activity.activityType} · {activity.status} ·
                            visibility {activity.visibility} · redaction{" "}
                            {activity.redactionStatus} · {activity.mappingCount}{" "}
                            mappings
                            {activity.curriculumNodeIds.length > 0
                              ? ` · curriculum ${activity.curriculumNodeIds.join(", ")}`
                              : ""}
                            {` · mapping rows ${activity.curriculumMappingCount}`}
                            {activity.latestCurriculumMapping
                              ? ` · latest mapping ${activity.latestCurriculumMapping}`
                              : ""}
                            {activity.tagLabels.length > 0
                              ? ` · tags ${activity.tagLabels.join(", ")}`
                              : ""}
                            {activity.contextSummary
                              ? ` · context ${activity.contextSummary}`
                              : ""}
                            {activity.contextDate
                              ? ` · date ${activity.contextDate}`
                              : ""}
                            {activity.latestSafetyCheck
                              ? ` · safety ${activity.latestSafetyCheck}`
                              : ` · safety checks ${activity.safetyCheckCount}`}
                            {` · comments ${activity.commentCount}`}
                            {activity.latestComment
                              ? ` · latest comment ${activity.latestComment}`
                              : ""}
                            {` · revisions ${activity.revisionCount}`}
                            {activity.latestRevision
                              ? ` · latest revision ${activity.latestRevision}`
                              : ""}
                            {` · flags ${activity.activeFlagCount}`}
                            {activity.latestFlag
                              ? ` · latest flag ${activity.latestFlag}`
                              : ""}
                            {` · links out ${activity.outboundLinkCount}`}
                            {` · links in ${activity.inboundLinkCount}`}
                            {activity.latestLink
                              ? ` · latest link ${activity.latestLink}`
                              : ""}
                            {` · attachments ${activity.attachmentCount}`}
                            {activity.latestAttachment
                              ? ` · latest attachment ${activity.latestAttachment}`
                              : ""}
                            {activity.latestAttachmentRedactionStatus
                              ? ` · attachment redaction ${activity.latestAttachmentRedactionStatus}`
                              : ""}
                            {activity.latestAttachmentVirusScanStatus
                              ? ` · attachment scan ${activity.latestAttachmentVirusScanStatus}`
                              : ""}
                            {activity.latestAttachmentStorageSummary
                              ? ` · attachment storage ${activity.latestAttachmentStorageSummary}`
                              : ""}
                            {activity.latestAttachmentDownloadBlockReason
                              ? " · attachment download blocked"
                              : ""}
                            {provenance
                              ? ` · provenance ${provenance.sourceSystem} ${provenance.activityType} ${provenance.sourceReferenceHash.slice(0, 12)}`
                              : ""}
                          </small>
                          {provenance ? (
                            <small data-testid="activity-provenance-summary">
                              {provenance.sourceResourceType} · recorded{" "}
                              {provenance.recordedAt.slice(0, 10)} · raw patient
                              identifiers stored: no
                            </small>
                          ) : null}
                          {activity.latestAttachmentId &&
                          activity.latestAttachmentDownloadAllowed ? (
                            <a
                              href={`/api/v1/portfolios/demo/activities/${activity.id}/attachments/${activity.latestAttachmentId}/download`}
                              download
                            >
                              Download attachment
                            </a>
                          ) : activity.latestAttachmentDownloadBlockReason ? (
                            <span>
                              {activity.latestAttachmentDownloadBlockReason}
                            </span>
                          ) : null}
                          {activity.latestAttachmentId &&
                          activitySignedDownloadUrls[
                            activity.latestAttachmentId
                          ] ? (
                            <a
                              href={
                                activitySignedDownloadUrls[
                                  activity.latestAttachmentId
                                ]
                              }
                              download
                            >
                              Signed attachment download
                            </a>
                          ) : null}
                          <button
                            type="button"
                            disabled={!activityCommentText.trim()}
                            onClick={() => void addActivityComment(activity.id)}
                          >
                            Add comment
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void recordActivityAdminCorrection(activity.id)
                            }
                          >
                            Record correction
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void addActivityCurriculumMapping(activity.id)
                            }
                          >
                            Add curriculum mapping
                          </button>
                          <button
                            type="button"
                            disabled={!activityFlagType.trim()}
                            onClick={() => void addActivityFlag(activity.id)}
                          >
                            Add flag
                          </button>
                          <button
                            type="button"
                            disabled={activities.length < 2}
                            onClick={() => void addActivityLink(activity.id)}
                          >
                            Add link
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void createActivityFollowUp(activity.id)
                            }
                          >
                            Create follow-up
                          </button>
                          {activity.activityType === "case_log" ? (
                            <button
                              type="button"
                              onClick={() => void attestCaseLog(activity.id)}
                            >
                              Attest case log
                            </button>
                          ) : null}
                          <button
                            type="button"
                            disabled={!activityTagName.trim()}
                            onClick={() => void addActivityTag(activity.id)}
                          >
                            Add tag
                          </button>
                          <button
                            type="button"
                            disabled={
                              (!activityAttachmentFilename.trim() &&
                                !activityAttachmentFile) ||
                              (!activityAttachmentFile &&
                                !activityAttachmentContent.trim()) ||
                              (activityAttachmentStorageProvider !==
                                "runtime" &&
                                !activityAttachmentStorageBucket.trim())
                            }
                            onClick={() =>
                              void addActivityAttachment(activity.id)
                            }
                          >
                            Add attachment
                          </button>
                          <button
                            type="button"
                            disabled={
                              (!activityAttachmentFilename.trim() &&
                                !activityAttachmentFile) ||
                              (!activityAttachmentFile &&
                                !activityAttachmentContent.trim()) ||
                              (activityAttachmentStorageProvider !==
                                "runtime" &&
                                !activityAttachmentStorageBucket.trim())
                            }
                            onClick={() => void uploadBlsCertificate()}
                          >
                            Upload BLS certificate
                          </button>
                          <button
                            type="button"
                            disabled={!activity.latestAttachmentId}
                            onClick={() =>
                              void scanLatestActivityAttachment(
                                activity.id,
                                activity.latestAttachmentId,
                              )
                            }
                          >
                            Scan attachment
                          </button>
                          <button
                            type="button"
                            disabled={!activity.latestAttachmentId}
                            onClick={() =>
                              void approveLatestActivityAttachmentRedaction(
                                activity.id,
                                activity.latestAttachmentId,
                              )
                            }
                          >
                            Approve attachment redaction
                          </button>
                          <button
                            type="button"
                            disabled={
                              !activity.latestAttachmentId ||
                              !activity.latestAttachmentDownloadAllowed
                            }
                            onClick={() =>
                              void issueLatestActivityAttachmentSignedUrl(
                                activity.id,
                                activity.latestAttachmentId,
                              )
                            }
                          >
                            Issue signed attachment URL
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </>
              )}
            </section>

            <section className="panel" aria-label="Provenance viewer">
              <h2>Provenance viewer</h2>
              {provenanceRecords.length === 0 ? (
                <p className="muted">No provenance records yet.</p>
              ) : (
                <ol data-testid="provenance-record-list">
                  {provenanceRecords.map((record) => (
                    <li key={record.id}>
                      <span>
                        {record.targetResourceType} · {record.activityType} ·{" "}
                        {record.sourceSystem}
                      </span>
                      <small>
                        {record.sourceResourceType} ·{" "}
                        {record.sourceReferenceHash.slice(0, 12)} · recorded{" "}
                        {record.recordedAt.slice(0, 10)}
                      </small>
                      <small>Raw patient identifiers stored: no</small>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="panel" aria-label="PDP">
              <h2>PDP</h2>
              <button
                type="button"
                onClick={() => void createPdpGoalFromPage()}
              >
                Create PDP goal
              </button>
              <button
                type="button"
                disabled={pdpItems.length === 0}
                onClick={() => void addPdpCurriculumMappingFromPage()}
              >
                Add PDP mapping
              </button>
              <button
                type="button"
                disabled={!pdpItems.some((item) => item.status === "planned")}
                onClick={() => void startPdpGoalFromPage()}
              >
                Start PDP goal
              </button>
              <button
                type="button"
                disabled={pdpItems.length === 0}
                onClick={() => void reviewPdpGoalFromPage()}
              >
                Review PDP goal
              </button>
              <button
                type="button"
                disabled={pdpItems.length === 0}
                onClick={() => void createPdpActionFromPage()}
              >
                Create PDP action
              </button>
              <button
                type="button"
                disabled={!openPdpAction}
                onClick={() => void completePdpActionFromPage()}
              >
                Complete PDP action
              </button>
              <button
                type="button"
                disabled={!openPdpAction}
                onClick={() => void createPdpActionTaskFromPage()}
              >
                Create PDP task
              </button>
              <button
                type="button"
                disabled={!openPdpAction}
                onClick={() => void createPdpActionNotificationFromPage()}
              >
                Notify PDP action
              </button>
              <p className="muted" data-testid="pdp-api-status">
                {pdpStatus}
              </p>
              {timeline.pdpRows.length === 0 ? (
                <p className="muted">No PDP goals yet.</p>
              ) : (
                <ol data-testid="pdp-list">
                  {timeline.pdpRows.map((item) => (
                    <li key={item.id}>
                      <span>{item.title}</span>
                      <small>
                        {item.status} · priority {item.priority} ·{" "}
                        {item.evidenceCount} evidence links · mappings{" "}
                        {item.curriculumMappingCount}
                        {item.latestCurriculumMapping
                          ? ` · latest mapping ${item.latestCurriculumMapping}`
                          : ""}
                        {item.learningNeed ? ` · need ${item.learningNeed}` : ""}
                        {item.actionPlan ? ` · action ${item.actionPlan}` : ""}
                        {item.successCriteria
                          ? ` · success ${item.successCriteria}`
                          : ""}
                        {item.targetDate ? ` · target ${item.targetDate}` : ""}
                        {item.achievedAt ? ` · achieved ${item.achievedAt}` : ""}
                      </small>
                    </li>
                  ))}
                </ol>
              )}
              {latestPdpReview ? (
                <ol data-testid="pdp-review-list">
                  <li>
                    <span>{latestPdpReview.comment}</span>
                    <small>
                      {latestPdpReview.outcome} ·{" "}
                      {latestPdpReview.reviewerUserId} · created{" "}
                      {latestPdpReview.createdAt}
                    </small>
                  </li>
                </ol>
              ) : null}
              {pdpActions.length > 0 ? (
                <ol data-testid="pdp-action-list">
                  {pdpActions.map((action) => (
                    <li key={action.id}>
                      <span>{action.title}</span>
                      <small>
                        {action.status} ·{" "}
                        {action.assignedToUserId ?? "unassigned"}
                        {action.dueDate ? ` · due ${action.dueDate}` : ""}
                      </small>
                    </li>
                  ))}
                </ol>
              ) : null}
            </section>
          </section>
        )}
      </section>
    </main>
  );
}

function RolePage(props: {
  role: RoleKey;
  title: string;
  status: string;
  actions: WorkflowAction[];
  queueItems: { label: string; value: number }[];
  worklistRows: WorklistRow[];
  runningWorkflow: WorkflowKey | null;
  results: WorkflowResult[];
  onRun: (key: WorkflowKey) => void;
}) {
  const [selectedDetail, setSelectedDetail] = useState<WorklistDetail | null>(
    null,
  );
  const [detailStatus, setDetailStatus] = useState("Select a worklist item.");

  useEffect(() => {
    setSelectedDetail(null);
    setDetailStatus("Select a worklist item.");
  }, [props.role]);

  async function openWorklistRow(row: WorklistRow) {
    setDetailStatus("Loading detail...");
    const body = (await getJson(
      `/api/v1/work-queues/${props.role}/${row.id}`,
    )) as {
      detail?: WorklistDetail;
    };
    if (!body.detail)
      throw new Error("Worklist detail response was incomplete.");
    setSelectedDetail(body.detail);
    setDetailStatus("Detail loaded.");
  }

  return (
    <section className="panel role-page" data-testid="role-page">
      <span className="eyebrow">{props.status}</span>
      <h2>{props.title}</h2>
      <section className="queue-summary" aria-label="Work queue">
        {props.queueItems.map((item) => (
          <div key={item.label} data-testid={`queue-${item.label}`}>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </section>
      <section className="worklist-layout">
        <section className="worklist" aria-label="Worklist">
          <h3>Worklist</h3>
          {props.worklistRows.length === 0 ? (
            <p className="muted">No worklist items yet.</p>
          ) : (
            <ol data-testid="worklist-rows">
              {props.worklistRows.map((row) => (
                <li key={row.id}>
                  <button
                    className="row-button"
                    type="button"
                    onClick={() => void openWorklistRow(row)}
                  >
                    <span>
                      {row.label} · {row.status}
                    </span>
                    <small>{row.detail}</small>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>
        <section
          className="detail-inspector"
          data-testid="worklist-detail"
          aria-label="Worklist detail"
        >
          <h3>Detail</h3>
          {selectedDetail ? (
            <>
              <strong>{selectedDetail.label}</strong>
              <dl>
                {selectedDetail.fields.map((field) => (
                  <div key={field.label}>
                    <dt>{field.label}</dt>
                    <dd>{field.value}</dd>
                  </div>
                ))}
              </dl>
              <p>{selectedDetail.nextAction}</p>
            </>
          ) : (
            <p className="muted">{detailStatus}</p>
          )}
        </section>
      </section>
      <ol className="action-list">
        {props.actions.map((action) => {
          const wpbaSubmitted =
            action.key === "assessment" &&
            props.results.some((result) => result.label === "WPBA");
          const reviewRequestCreated =
            action.key === "reviewRequest" &&
            props.results.some((result) => result.label === "Review request");
          const supervisorReportSubmitted =
            action.key === "supervisorReport" &&
            props.results.some(
              (result) => result.label === "Supervisor report",
            );
          const msfReleaseComplete =
            action.key === "msfRelease" &&
            props.results.some((result) => result.label === "MSF report");
          const arcpAcknowledgeComplete =
            action.key === "arcpAcknowledge" &&
            props.results.some((result) => result.label === "ARCP outcome");
          const aiMappingComplete =
            action.key === "aiSuggestion" &&
            props.results.some((result) => result.label === "AI suggestion");
          const exportRequested =
            action.key === "export" &&
            props.results.some((result) => result.label === "Export");
          const hospitalImportComplete =
            action.key === "hospitalImport" &&
            props.results.some((result) => result.label === "Hospital import");
          const mcpRequestComplete =
            action.key === "mcpInvocation" &&
            props.results.some((result) => result.label === "MCP invocation");
          return (
            <li key={action.key}>
              <span>{action.description}</span>
              <button
                type="button"
                disabled={
                  props.runningWorkflow !== null ||
                  wpbaSubmitted ||
                  reviewRequestCreated ||
                  supervisorReportSubmitted ||
                  msfReleaseComplete ||
                  arcpAcknowledgeComplete ||
                  aiMappingComplete ||
                  exportRequested ||
                  hospitalImportComplete ||
                  mcpRequestComplete
                }
                onClick={() => props.onRun(action.key)}
              >
                {props.runningWorkflow === action.key
                  ? "Running..."
                  : action.label}
              </button>
              {wpbaSubmitted ? (
                <small>WPBA workflow has already been submitted.</small>
              ) : null}
              {reviewRequestCreated ? (
                <small>Review request has already been created.</small>
              ) : null}
              {supervisorReportSubmitted ? (
                <small>ESR has already been submitted.</small>
              ) : null}
              {msfReleaseComplete ? (
                <small>MSF release has already completed.</small>
              ) : null}
              {arcpAcknowledgeComplete ? (
                <small>ARCP outcome has already been acknowledged.</small>
              ) : null}
              {aiMappingComplete ? (
                <small>AI mapping has already been accepted.</small>
              ) : null}
              {exportRequested ? (
                <small>Portfolio export has already been requested.</small>
              ) : null}
              {hospitalImportComplete ? (
                <small>Hospital case import has already completed.</small>
              ) : null}
              {mcpRequestComplete ? (
                <small>MCP approval has already been requested.</small>
              ) : null}
            </li>
          );
        })}
      </ol>
      <section className="result-ledger" aria-label="Workflow results">
        <h3>Workflow results</h3>
        {props.results.length === 0 ? (
          <p className="muted">No workflow results yet.</p>
        ) : (
          <ol data-testid="workflow-results">
            {props.results.map((result) => (
              <li key={result.id}>
                <span>
                  {result.label} · {result.status}
                </span>
                <small>{result.detail}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function GovernanceDashboard(props: {
  title: string;
  rows: { label: string; value: number }[];
  testId: string;
}) {
  return (
    <section className="grid" data-testid={props.testId}>
      <section className="panel" aria-label={props.title}>
        <h2>{props.title}</h2>
        <ol>
          {props.rows.map((row) => (
            <li key={row.label}>
              <span>{row.label}</span>
              <strong>{row.value}</strong>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}

function DemoGuidePage() {
  const steps = [
    {
      title: "1. Portfolio and evidence",
      href: "/app/portfolios/demo",
      routeLabel: "Open portfolio",
      detail: "Review the learner timeline, create evidence, filter activity rows, and inspect curriculum coverage.",
    },
    {
      title: "2. PDP and mappings",
      href: "/app/portfolios/demo/pdp",
      routeLabel: "Open PDP",
      detail: "Create a goal, link evidence, map curriculum outcomes, create tasks, and send notifications.",
    },
    {
      title: "3. WPBA assessment",
      href: "/app/portfolios/demo/assessments",
      routeLabel: "Open assessments",
      detail: "Send a WPBA request, submit the external assessor form, and map the submitted form.",
    },
    {
      title: "4. Patient feedback",
      href: "/app/portfolios/demo/patient-feedback",
      routeLabel: "Open patient feedback",
      detail: "Invite raters, manage contacts, resend links, submit public forms, and release the report.",
    },
    {
      title: "5. ARCP workflow",
      href: "/app/arcp/outcome-form",
      routeLabel: "Open ARCP form",
      detail: "Prepare evidence, submit/sign/release an outcome, acknowledge it as trainee, and review follow-up actions.",
    },
    {
      title: "6. Admin operations",
      href: "/app/admin/imports",
      routeLabel: "Open imports",
      detail: "Run staged imports, review migration/retention pages, and check export lifecycle actions.",
    },
    {
      title: "7. Form builder catalogue",
      href: "/app/admin/form-builder",
      routeLabel: "Open form builder",
      detail: "Inspect template versions, sections, fields, options, calculation rules, and assessment type linkage.",
    },
  ];

  return (
    <section className="grid" data-testid="demo-guide-page">
      <section className="panel" aria-label="Demo review guide">
        <h2>Demo guide</h2>
        <p className="muted">
          Start here when reviewing the runnable platform. The links below follow
          the most complete smoke-tested path through the product.
        </p>
        <ol data-testid="demo-guide-step-list">
          {steps.map((step) => (
            <li key={step.href}>
              <span>{step.title}</span>
              <small>{step.detail}</small>
              <a href={step.href}>{step.routeLabel}</a>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Current build status">
        <h2>Build status</h2>
        <ol>
          <li>
            <span>Last completed slice</span>
            <strong>421-demo-review-guide-page</strong>
          </li>
          <li>
            <span>Validation command</span>
            <strong>pnpm validate</strong>
          </li>
          <li>
            <span>Handover file</span>
            <strong>doc/plan/HANDOVER.md</strong>
          </li>
        </ol>
      </section>
    </section>
  );
}

function CoverageSnapshotsPage(props: {
  rows: { label: string; value: number }[];
  status: string;
  snapshots: CoverageSnapshotRecord[];
  onGenerate: () => void;
  requirementSets: RequirementSet[];
  requirementStatus: string;
  requirementSnapshots: RequirementProgressSnapshot[];
  onGenerateRequirementProgress: () => void;
}) {
  const activeRequirementSet = props.requirementSets[0];

  return (
    <section className="grid" data-testid="curriculum-coverage-dashboard">
      <section className="panel" aria-label="Curriculum coverage">
        <h2>Curriculum coverage</h2>
        <ol>
          {props.rows.map((row) => (
            <li key={row.label}>
              <span>{row.label}</span>
              <strong>{row.value}</strong>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel form" aria-label="Coverage snapshots">
        <h2>Coverage snapshots</h2>
        <button type="button" onClick={props.onGenerate}>
          Generate coverage snapshot
        </button>
        <p className="muted" data-testid="coverage-snapshot-status">
          {props.status}
        </p>
        {props.snapshots.length === 0 ? (
          <p className="muted">No coverage snapshots recorded.</p>
        ) : (
          <ol data-testid="coverage-snapshot-list">
            {props.snapshots.map((snapshot) => (
              <li key={snapshot.id}>
                <span>
                  {snapshot.generatedBy} · {snapshot.generatedAt}
                </span>
                <small>
                  {snapshot.coverage.mappedSubmittedActivities} mapped activities ·{" "}
                  {Object.keys(snapshot.coverage.curriculumNodeCounts).length} nodes
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel form" aria-label="Requirement progress snapshots">
        <h2>Requirement progress</h2>
        <button type="button" onClick={props.onGenerateRequirementProgress}>
          Generate requirement progress
        </button>
        <p className="muted" data-testid="requirement-progress-status">
          {props.requirementStatus}
        </p>
        <p className="muted">
          {activeRequirementSet?.name ?? "No active requirement set"}
        </p>
        {props.requirementSnapshots.length === 0 ? (
          <p className="muted">No requirement progress snapshots recorded.</p>
        ) : (
          <ol data-testid="requirement-progress-list">
            {props.requirementSnapshots.map((snapshot) => (
              <li key={snapshot.id}>
                <span>
                  {snapshot.progress.metRules}/{snapshot.progress.totalRules} requirements met
                </span>
                <small>
                  missing {snapshot.missingItems.length} · blocking{" "}
                  {snapshot.blockingItems.length} · {snapshot.generatedAt}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function CoverageSnapshotHistoryPage(props: {
  status: string;
  coverage: CoverageSnapshotRecord["coverage"];
  snapshots: CoverageSnapshotRecord[];
  onGenerate: () => void;
}) {
  const currentNodeCount = Object.keys(props.coverage.curriculumNodeCounts).length;

  return (
    <section className="grid" data-testid="coverage-snapshots-page">
      <section className="panel form" aria-label="Coverage snapshot actions">
        <h2>Coverage snapshots</h2>
        <button type="button" onClick={props.onGenerate}>
          Generate coverage snapshot
        </button>
        <p className="muted" data-testid="coverage-snapshot-page-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Current coverage summary">
        <h2>Current coverage</h2>
        <div data-testid="coverage-current-summary">
          <strong>{props.coverage.mappedSubmittedActivities}</strong>
          <small>
            mapped submitted activities · {currentNodeCount} mapped curriculum
            nodes · {props.coverage.curriculumVersionId}
          </small>
        </div>
      </section>
      <section className="panel" aria-label="Generated coverage snapshots">
        <h2>Generated snapshots</h2>
        {props.snapshots.length === 0 ? (
          <p className="muted">No coverage snapshots recorded.</p>
        ) : (
          <ol data-testid="coverage-snapshot-page-list">
            {props.snapshots.map((snapshot) => (
              <li key={snapshot.id}>
                <span>
                  {snapshot.generatedBy} · {snapshot.generatedAt}
                </span>
                <small>
                  {snapshot.coverage.mappedSubmittedActivities} mapped activities ·{" "}
                  {Object.keys(snapshot.coverage.curriculumNodeCounts).length}{" "}
                  nodes · {snapshot.curriculumVersionId}
                </small>
                <small>
                  source {String(snapshot.metadata?.source ?? "unknown")}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function RequirementProgressPage(props: {
  status: string;
  requirementSets: RequirementSet[];
  snapshots: RequirementProgressSnapshot[];
  onGenerate: () => void;
}) {
  const activeRequirementSet = props.requirementSets[0];
  const latestSnapshot = props.snapshots[0];

  return (
    <section className="grid" data-testid="requirement-progress-page">
      <section className="panel form" aria-label="Requirement progress actions">
        <h2>Requirement progress</h2>
        <button type="button" onClick={props.onGenerate}>
          Generate requirement progress
        </button>
        <p className="muted" data-testid="requirement-progress-page-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Requirement set">
        <h2>Requirement set</h2>
        <div data-testid="requirement-progress-subject">
          <strong>{activeRequirementSet?.name ?? "No active requirement set"}</strong>
          <small>
            snapshots {props.snapshots.length}
            {latestSnapshot
              ? ` · latest ${latestSnapshot.generatedAt.slice(0, 19)}`
              : ""}
          </small>
        </div>
      </section>
      <section className="panel" aria-label="Requirement progress snapshots">
        <h2>Generated snapshots</h2>
        {props.snapshots.length === 0 ? (
          <p className="muted">No requirement progress snapshots recorded.</p>
        ) : (
          <ol data-testid="requirement-progress-page-list">
            {props.snapshots.map((snapshot) => (
              <li key={snapshot.id}>
                <span>
                  {snapshot.progress.metRules}/{snapshot.progress.totalRules}{" "}
                  requirements met
                </span>
                <small>
                  unmet {snapshot.progress.unmetRules} · blocking{" "}
                  {snapshot.progress.blockingUnmetRules} · missing{" "}
                  {snapshot.missingItems.length} · blocking items{" "}
                  {snapshot.blockingItems.length}
                </small>
                <small>
                  set {snapshot.requirementSetId} · source{" "}
                  {String(snapshot.metadata?.source ?? "unknown")}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Requirement gaps">
        <h2>Gaps</h2>
        {!latestSnapshot ? (
          <p className="muted">No generated gaps yet.</p>
        ) : (
          <ol data-testid="requirement-gap-list">
            {[
              ...latestSnapshot.blockingItems,
              ...latestSnapshot.missingItems.filter(
                (item) =>
                  !latestSnapshot.blockingItems.some(
                    (blocking) => blocking.ruleKey === item.ruleKey,
                  ),
              ),
            ].map((item) => (
              <li key={item.ruleKey}>
                <span>
                  {item.title} · {item.severity}
                </span>
                <small>
                  {item.count}/{item.required} · {item.ruleKey}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function FormBuilderCataloguePage(props: {
  status: string;
  templates: FormTemplate[];
  templateVersions: FormTemplateVersion[];
  sections: FormSection[];
  fields: FormField[];
  options: FormFieldOption[];
  calculationRules: FormCalculationRule[];
  assessmentTypes: AssessmentType[];
  assessmentTypeVersions: AssessmentTypeVersion[];
}) {
  return (
    <section className="grid" data-testid="form-builder-catalogue-page">
      <section className="panel" aria-label="Form builder status">
        <h2>Form builder</h2>
        <p className="muted" data-testid="form-builder-status">
          {props.status}
        </p>
        <ol>
          <li>
            <span>Templates</span>
            <strong>{props.templates.length}</strong>
          </li>
          <li>
            <span>Fields</span>
            <strong>{props.fields.length}</strong>
          </li>
          <li>
            <span>Calculation rules</span>
            <strong>{props.calculationRules.length}</strong>
          </li>
          <li>
            <span>Assessment types</span>
            <strong>{props.assessmentTypes.length}</strong>
          </li>
        </ol>
      </section>
      <section className="panel" aria-label="Form templates">
        <h2>Templates</h2>
        {props.templates.length === 0 ? (
          <p className="muted">No form templates configured.</p>
        ) : (
          <ol data-testid="form-template-list">
            {props.templates.map((template) => {
              const versions = props.templateVersions.filter(
                (version) => version.formTemplateId === template.id,
              );

              return (
                <li key={template.id}>
                  <span>
                    {template.name} · {template.formType} · {template.status}
                  </span>
                  {template.description ? (
                    <small>{template.description}</small>
                  ) : null}
                  <ol>
                    {versions.map((version) => {
                      const sections = props.sections.filter(
                        (section) =>
                          section.formTemplateVersionId === version.id,
                      );
                      const fields = props.fields.filter(
                        (field) => field.formTemplateVersionId === version.id,
                      );
                      const rules = props.calculationRules.filter(
                        (rule) => rule.formTemplateVersionId === version.id,
                      );

                      return (
                        <li key={version.id}>
                          <span>
                            version {version.versionLabel} ·{" "}
                            {version.publicationStatus}
                          </span>
                          <small>
                            sections {sections.length} · fields {fields.length} ·
                            rules {rules.length}
                          </small>
                          <ol>
                            {sections.map((section) => (
                              <li key={section.id}>
                                <span>
                                  section {section.title} · {section.key}
                                </span>
                                {section.description ? (
                                  <small>{section.description}</small>
                                ) : null}
                              </li>
                            ))}
                            {fields.map((field) => {
                              const options = props.options.filter(
                                (option) => option.formFieldId === field.id,
                              );

                              return (
                                <li key={field.id}>
                                  <span>
                                    field {field.label} · {field.fieldType} ·{" "}
                                    {field.required ? "required" : "optional"}
                                  </span>
                                  <small>
                                    key {field.key} · editable{" "}
                                    {field.editableRoleKeys.join(", ")}
                                  </small>
                                  {options.length === 0 ? null : (
                                    <small>
                                      options{" "}
                                      {options
                                        .map(
                                          (option) =>
                                            `${option.label} score ${option.score ?? "none"}`,
                                        )
                                        .join(", ")}
                                    </small>
                                  )}
                                </li>
                              );
                            })}
                            {rules.map((rule) => (
                              <li key={rule.id}>
                                <span>
                                  rule {rule.ruleKey} · {rule.ruleType} ·{" "}
                                  {rule.status}
                                </span>
                                <small>
                                  expression {compactJson(rule.expression)}
                                </small>
                              </li>
                            ))}
                          </ol>
                        </li>
                      );
                    })}
                  </ol>
                </li>
              );
            })}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Assessment catalogue">
        <h2>Assessment catalogue</h2>
        {props.assessmentTypes.length === 0 ? (
          <p className="muted">No assessment types configured.</p>
        ) : (
          <ol data-testid="assessment-catalogue-list">
            {props.assessmentTypes.map((assessmentType) => {
              const template = props.templates.find(
                (current) => current.id === assessmentType.formTemplateId,
              );
              const versions = props.assessmentTypeVersions.filter(
                (version) => version.assessmentTypeId === assessmentType.id,
              );

              return (
                <li key={assessmentType.id}>
                  <span>
                    {assessmentType.code} · {assessmentType.name} ·{" "}
                    {assessmentType.status}
                  </span>
                  <small>
                    category {assessmentType.assessmentCategory} · case log{" "}
                    {String(assessmentType.requiresCaseLog)} · external{" "}
                    {String(assessmentType.allowsExternalAssessor)} · trainee{" "}
                    {String(assessmentType.allowsTraineeInitiated)} · mappings{" "}
                    {assessmentType.maxCurriculumMappings ?? "unlimited"}
                  </small>
                  <small>
                    template {template?.name ?? assessmentType.formTemplateId}
                  </small>
                  <ol>
                    {versions.map((version) => {
                      const templateVersion = props.templateVersions.find(
                        (current) =>
                          current.id === version.formTemplateVersionId,
                      );

                      return (
                        <li key={version.id}>
                          <span>
                            version {version.status} · template version{" "}
                            {templateVersion?.versionLabel ??
                              version.formTemplateVersionId}
                          </span>
                          <small>rule {compactJson(version.rule)}</small>
                        </li>
                      );
                    })}
                  </ol>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </section>
  );
}

function compactJson(value: Record<string, unknown>) {
  return JSON.stringify(value).replaceAll(",", ", ");
}

function DashboardSnapshotsPage(props: {
  status: string;
  snapshots: PortfolioDashboardSnapshotView[];
  onCreate: () => void;
}) {
  return (
    <section className="grid">
      <section
        className="panel form"
        aria-label="Portfolio dashboard snapshots"
      >
        <h2>Dashboard snapshots</h2>
        <button type="button" onClick={props.onCreate}>
          Create dashboard snapshot
        </button>
        <p className="muted" data-testid="dashboard-snapshot-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Saved dashboard snapshots">
        <h2>Saved snapshots</h2>
        {props.snapshots.length === 0 ? (
          <p className="muted">No dashboard snapshots recorded.</p>
        ) : (
          <ol data-testid="dashboard-snapshot-list">
            {props.snapshots.map((snapshot) => (
              <li key={snapshot.id}>
                <span>
                  {snapshot.snapshotDate} · {snapshot.generatedAt}
                </span>
                <small>{snapshotMetricsLabel(snapshot.metrics)}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ProgrammeDashboardSnapshotsPage(props: {
  status: string;
  snapshots: ProgrammeDashboardSnapshotView[];
  onCreate: () => void;
}) {
  return (
    <section className="grid">
      <section
        className="panel form"
        aria-label="Programme dashboard snapshots"
      >
        <h2>Programme snapshots</h2>
        <button type="button" onClick={props.onCreate}>
          Create programme snapshot
        </button>
        <p className="muted" data-testid="programme-snapshot-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Saved programme snapshots">
        <h2>Saved programme snapshots</h2>
        {props.snapshots.length === 0 ? (
          <p className="muted">No programme snapshots recorded.</p>
        ) : (
          <ol data-testid="programme-snapshot-list">
            {props.snapshots.map((snapshot) => (
              <li key={snapshot.id}>
                <span>
                  {snapshot.snapshotDate} · {snapshot.generatedAt}
                </span>
                <small>{snapshotMetricsLabel(snapshot.metrics)}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function OrganisationDashboardSnapshotsPage(props: {
  status: string;
  snapshots: OrganisationDashboardSnapshotView[];
  onCreate: () => void;
}) {
  return (
    <section className="grid">
      <section
        className="panel form"
        aria-label="Organisation dashboard snapshots"
      >
        <h2>Organisation snapshots</h2>
        <button type="button" onClick={props.onCreate}>
          Create organisation snapshot
        </button>
        <p className="muted" data-testid="organisation-snapshot-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Saved organisation snapshots">
        <h2>Saved organisation snapshots</h2>
        {props.snapshots.length === 0 ? (
          <p className="muted">No organisation snapshots recorded.</p>
        ) : (
          <ol data-testid="organisation-snapshot-list">
            {props.snapshots.map((snapshot) => (
              <li key={snapshot.id}>
                <span>
                  {snapshot.snapshotDate} · {snapshot.generatedAt}
                </span>
                <small>{snapshotMetricsLabel(snapshot.metrics)}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function snapshotMetricsLabel(metrics: Record<string, unknown>) {
  return Object.entries(metrics)
    .map(([key, value]) => `${key}: ${snapshotMetricValue(value)}`)
    .join(" · ");
}

function snapshotMetricValue(value: unknown): string {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, nestedValue]) => `${key} ${snapshotMetricValue(nestedValue)}`)
      .join(" / ");
  }

  return String(value);
}

function AssessmentPage(props: {
  assessorEmail: string;
  assessmentStatus: string;
  requests: AssessmentRequestView[];
  formCurriculumMappings: FormCurriculumMappingView[];
  canSubmitExternal: boolean;
  onAssessorEmailChange: (value: string) => void;
  onRequest: () => void;
  onSubmitExternal: () => void;
  onAddFormCurriculumMapping: (formSubmissionId: string) => void;
}) {
  const hasRequest = props.requests.length > 0;
  return (
    <section className="grid">
      <form
        className="panel form"
        aria-label="Request assessment"
        onSubmit={(event) => {
          event.preventDefault();
          props.onRequest();
        }}
      >
        <h2>Request assessment</h2>
        <label>
          Assessor email
          <input
            type="email"
            value={props.assessorEmail}
            onChange={(event) =>
              props.onAssessorEmailChange(event.target.value)
            }
          />
        </label>
        <button type="submit" disabled={hasRequest}>
          Send WPBA request
        </button>
        <button
          type="button"
          disabled={!props.canSubmitExternal}
          onClick={props.onSubmitExternal}
        >
          Submit external assessor form
        </button>
        {props.canSubmitExternal ? null : (
          <p className="muted">
            No active external assessor token is available.
          </p>
        )}
        {hasRequest ? (
          <p className="muted">A WPBA request has already been sent.</p>
        ) : null}
        <p className="muted" data-testid="assessment-api-status">
          {props.assessmentStatus}
        </p>
      </form>
      <section className="panel" aria-label="Assessment requests">
        <h2>Assessment requests</h2>
        {props.requests.length === 0 ? (
          <p className="muted">No assessment requests yet.</p>
        ) : (
          <ol data-testid="assessment-request-list">
            {props.requests.map((request) => {
              const mappings = props.formCurriculumMappings.filter(
                (mapping) =>
                  mapping.formSubmissionId === request.submittedFormSubmissionId,
              );
              const latestMapping = mappings[0];

              return (
                <li key={request.id}>
                  <span>
                    {request.assessorName ?? request.assessorEmail ?? "Assessor"}{" "}
                    · {request.status}
                  </span>
                  <small>
                    {request.assessorEmail ?? "No assessor email"}
                    {request.submittedFormSubmissionId
                      ? ` · form ${request.submittedFormSubmissionId}`
                      : ""}
                    {` · form mappings ${mappings.length}`}
                    {latestMapping
                      ? ` · latest form mapping ${latestMapping.curriculumNodeId} ${latestMapping.status}`
                      : ""}
                  </small>
                  {request.submittedFormSubmissionId ? (
                    <button
                      type="button"
                      onClick={() =>
                        props.onAddFormCurriculumMapping(
                          request.submittedFormSubmissionId!,
                        )
                      }
                    >
                      Add form mapping
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </section>
  );
}

function FormCurriculumMappingsPage(props: {
  status: string;
  requests: AssessmentRequestView[];
  mappings: FormCurriculumMappingView[];
  onAddMapping: (formSubmissionId: string) => void;
}) {
  const request = props.requests.find(
    (current) => current.submittedFormSubmissionId,
  );
  const formSubmissionId = request?.submittedFormSubmissionId;
  const mappings = formSubmissionId
    ? props.mappings
        .filter((mapping) => mapping.formSubmissionId === formSubmissionId)
        .sort((left, right) =>
          left.curriculumNodeId.localeCompare(right.curriculumNodeId),
        )
    : [];
  const hasMapping = mappings.length > 0;

  return (
    <section className="grid">
      <section className="panel form" aria-label="Form mapping actions">
        <h2>Form mappings</h2>
        <button
          type="button"
          disabled={!formSubmissionId || hasMapping}
          onClick={() => formSubmissionId && props.onAddMapping(formSubmissionId)}
        >
          Add form curriculum mapping
        </button>
        {hasMapping ? (
          <p className="muted">A form curriculum mapping already exists.</p>
        ) : null}
        <p className="muted" data-testid="form-mapping-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Form mapping subject">
        <h2>Form submission</h2>
        {!request || !formSubmissionId ? (
          <p className="muted">No submitted form is available for mapping.</p>
        ) : (
          <div data-testid="form-mapping-subject">
            <strong>
              {request.assessorName ?? request.assessorEmail ?? "Assessment"}
            </strong>
            <small>
              {request.status} · form {formSubmissionId} · mappings{" "}
              {mappings.length}
            </small>
            {request.assessorEmail ? <small>{request.assessorEmail}</small> : null}
          </div>
        )}
      </section>
      <section className="panel" aria-label="Form mapping rows">
        <h2>Mapping rows</h2>
        {mappings.length === 0 ? (
          <p className="muted">No form curriculum mappings yet.</p>
        ) : (
          <ol data-testid="form-mapping-list">
            {mappings.map((mapping) => (
              <li key={mapping.id}>
                <span>
                  {mapping.curriculumNodeId} · {mapping.status}
                </span>
                <small>
                  form {mapping.formSubmissionId} · mapped by{" "}
                  {mapping.mappedByUserId ?? "unknown"} · source{" "}
                  {String(mapping.metadata?.source ?? "unknown")}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function MsfPage(props: {
  status: string;
  reports: MsfReportView[];
  onRelease: () => void;
}) {
  const hasReleasedReport = props.reports.length > 0;
  return (
    <section className="grid">
      <section className="panel form" aria-label="MSF release">
        <h2>MSF</h2>
        <button
          type="button"
          disabled={hasReleasedReport}
          onClick={props.onRelease}
        >
          Release anonymised MSF report
        </button>
        {hasReleasedReport ? (
          <p className="muted">
            An anonymised MSF report has already been released.
          </p>
        ) : null}
        <p className="muted" data-testid="msf-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Released MSF reports">
        <h2>Released reports</h2>
        {props.reports.length === 0 ? (
          <p className="muted">No released MSF reports yet.</p>
        ) : (
          <ol data-testid="msf-report-list">
            {props.reports.map((report) => (
              <li key={report.id}>
                <span>
                  {report.responseCount} anonymous responses ·{" "}
                  {report.releaseStatus}
                </span>
                <small>{report.narrativeSummary}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function PatientFeedbackPage(props: {
  status: string;
  reports: MsfReportView[];
  invites: PatientFeedbackInviteView[];
  notifications: NotificationView[];
  workflowEvents: WorkflowEventView[];
  inviteCount: number;
  contacts: PatientFeedbackContactInput[];
  selectedContactIndex: number | null;
  onContactChange: (contacts: PatientFeedbackContactInput[]) => void;
  onAddContact: () => void;
  onRemoveContact: (index: number) => void;
  onSelectContactForUpdate: (index: number) => void;
  onInvite: () => void;
  onAddInvite: () => void;
  onUpdateInvite: (inviteId: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  onCancelInvite: (inviteId: string) => void;
  onResend: (inviteId?: string) => void;
  onRetryResend: (inviteId: string) => void;
}) {
  const selectedContact =
    props.selectedContactIndex === null
      ? undefined
      : props.contacts[props.selectedContactIndex];
  const contactEmailReady = (contact?: PatientFeedbackContactInput) =>
    Boolean(contact?.email.trim().includes("@"));
  const selectedContactEmail = selectedContact?.email.trim() ?? "";
  const selectedContactReady = contactEmailReady(selectedContact);
  const inviteContactsReady = props.contacts.every(contactEmailReady);
  const addInviteContactReady =
    props.inviteCount > 0 && contactEmailReady(props.contacts.at(-1));
  const invalidContactLabels = props.contacts
    .map((contact, index) =>
      contactEmailReady(contact) ? "" : `patient ${index + 1}`,
    )
    .filter(Boolean);
  const selectedContactEmailLabel =
    selectedContactEmail === ""
      ? "No email"
      : selectedContactReady
        ? selectedContactEmail
        : "Invalid email";
  return (
    <section className="grid">
      <section className="panel form" aria-label="Patient feedback collection">
        <h2>Patient feedback</h2>
        {props.contacts.map((contact, index) => (
          <div className="field-row" key={index}>
            <label>
              Patient {index + 1} email
              <input
                type="email"
                value={contact.email}
                onChange={(event) =>
                  props.onContactChange(
                    props.contacts.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, email: event.target.value }
                        : item,
                    ),
                  )
                }
              />
            </label>
            <label>
              Patient {index + 1} phone
              <input
                type="tel"
                value={contact.phone}
                onChange={(event) =>
                  props.onContactChange(
                    props.contacts.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, phone: event.target.value }
                        : item,
                    ),
                  )
                }
              />
            </label>
            {props.contacts.length > 2 ? (
              <button
                type="button"
                onClick={() => props.onRemoveContact(index)}
              >
                Remove patient {index + 1} contact
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => props.onSelectContactForUpdate(index)}
            >
              Use patient {index + 1} for row updates
            </button>
            {props.selectedContactIndex === index ? (
              <small>Patient {index + 1} selected for row updates</small>
            ) : null}
          </div>
        ))}
        <button type="button" onClick={props.onAddContact}>
          Add patient feedback contact
        </button>
        <button
          type="button"
          disabled={!inviteContactsReady}
          onClick={props.onInvite}
        >
          Invite patient feedback
        </button>
        <button
          type="button"
          disabled={!addInviteContactReady}
          onClick={props.onAddInvite}
        >
          Add contact to open cycle
        </button>
        {invalidContactLabels.length > 0 ? (
          <p className="muted">
            Fix patient feedback contact email for{" "}
            {invalidContactLabels.join(", ")}.
          </p>
        ) : null}
        <button
          type="button"
          disabled={props.inviteCount === 0}
          onClick={props.onSubmit}
        >
          Submit patient feedback responses
        </button>
        <button
          type="button"
          disabled={props.inviteCount === 0}
          onClick={props.onCancel}
        >
          Cancel patient feedback invitations
        </button>
        <button
          type="button"
          disabled={props.inviteCount === 0}
          onClick={() => props.onResend()}
        >
          Resend patient feedback link
        </button>
        <p className="muted" data-testid="patient-feedback-api-status">
          {props.status}
        </p>
        {props.inviteCount > 0 ? (
          <p className="muted">
            {props.inviteCount} patient invitation(s) open.
          </p>
        ) : null}
        {props.invites.length > 0 ? (
          <>
            {props.selectedContactIndex === null ? (
              <p className="muted">
                Select a patient feedback contact before updating invitation
                rows.
              </p>
            ) : selectedContact ? (
              <p className="muted">
                Row updates will use patient {props.selectedContactIndex + 1}:{" "}
                {selectedContactEmailLabel} ·{" "}
                {selectedContact.phone || "No phone"}
              </p>
            ) : null}
            <ol data-testid="patient-feedback-invitation-list">
              {props.invites.map((invite) => {
                const resendNotifications = props.notifications.filter(
                  (notification) =>
                    notification.notificationType ===
                      "patient_feedback.link_resent" &&
                    notification.resourceId === invite.id &&
                    notification.recipientEmail === invite.raterEmail,
                );
                const resendStatus = resendNotifications
                  .map(
                    (notification) =>
                      `${notification.channel} ${notification.status}`,
                  )
                  .join(" · ");
                const resendNotificationIds = new Set(
                  resendNotifications.map((notification) => notification.id),
                );
                const resendHistory = props.workflowEvents
                  .filter(
                    (event) =>
                      event.workflowKey === "notification_delivery" &&
                      resendNotificationIds.has(event.resourceId),
                  )
                  .sort((left, right) =>
                    left.occurredAt.localeCompare(right.occurredAt),
                  )
                  .map(
                    (event) =>
                      `${event.eventType} · ${String(
                        event.payload?.channel ?? "unknown channel",
                      )} · ${event.occurredAt.slice(0, 16)}`,
                  )
                  .join(" · ");
                const hasFailedResend = resendNotifications.some(
                  (notification) => notification.status === "failed",
                );
                return (
                  <li key={invite.id}>
                    <span>
                      {invite.raterEmail ?? "Patient contact"} ·{" "}
                      {invite.status ?? "invited"}
                    </span>
                    <small>
                      {invite.raterPhone ?? "No phone"} · expires{" "}
                      {invite.expiresAt?.slice(0, 10) ?? "not set"}
                    </small>
                    <small>
                      Resend delivery: {resendStatus || "not resent"}
                    </small>
                    {resendHistory ? (
                      <small>Resend history: {resendHistory}</small>
                    ) : null}
                    {invite.token ? (
                      <a
                        href={`/patient-feedback/${encodeURIComponent(invite.token)}`}
                      >
                        One-time feedback link for{" "}
                        {invite.raterEmail ?? "patient feedback"}
                      </a>
                    ) : invite.status === "invited" ? (
                      <small>
                        Link refresh required: resend before sharing.
                      </small>
                    ) : null}
                    <button
                      type="button"
                      disabled={!selectedContactReady}
                      onClick={() => props.onUpdateInvite(invite.id)}
                    >
                      Update {invite.raterEmail ?? "patient feedback"} from
                      contact form
                    </button>
                    <button
                      type="button"
                      onClick={() => props.onResend(invite.id)}
                    >
                      Resend {invite.raterEmail ?? "patient feedback"} link
                    </button>
                    {hasFailedResend ? (
                      <button
                        type="button"
                        onClick={() => props.onRetryResend(invite.id)}
                      >
                        Retry {invite.raterEmail ?? "patient feedback"} resend
                        delivery
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => props.onCancelInvite(invite.id)}
                    >
                      Cancel {invite.raterEmail ?? "patient feedback"}{" "}
                      invitation
                    </button>
                  </li>
                );
              })}
            </ol>
          </>
        ) : null}
      </section>
      <section className="panel" aria-label="Released patient feedback">
        <h2>Released patient feedback</h2>
        {props.reports.length === 0 ? (
          <p className="muted">No released patient feedback yet.</p>
        ) : (
          <ol data-testid="patient-feedback-report-list">
            {props.reports.map((report) => (
              <li key={report.id}>
                <span>
                  {report.responseCount} anonymous patient responses ·{" "}
                  {report.releaseStatus}
                </span>
                <small>{report.narrativeSummary}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function PatientFeedbackPublicPage(props: {
  status: string;
  onSubmit: (answers: { communicationRating: number; comment: string }) => void;
}) {
  const [communicationRating, setCommunicationRating] = useState(5);
  const [comment, setComment] = useState("");
  const submitted = props.status === "Patient feedback submitted";

  return (
    <main className="workspace">
      <section className="panel form" aria-label="Patient feedback form">
        <span className="eyebrow">Patient feedback</span>
        <h1>Submit feedback</h1>
        <label>
          Communication rating
          <select
            value={communicationRating}
            disabled={submitted}
            onChange={(event) =>
              setCommunicationRating(Number(event.currentTarget.value))
            }
          >
            <option value={5}>5</option>
            <option value={4}>4</option>
            <option value={3}>3</option>
            <option value={2}>2</option>
            <option value={1}>1</option>
          </select>
        </label>
        <label>
          Comment
          <textarea
            value={comment}
            disabled={submitted}
            onChange={(event) => setComment(event.currentTarget.value)}
          />
        </label>
        <button
          type="button"
          disabled={submitted}
          onClick={() =>
            props.onSubmit({ communicationRating, comment: comment.trim() })
          }
        >
          Submit feedback
        </button>
        {submitted ? (
          <p className="muted">
            This patient feedback response has already been submitted.
          </p>
        ) : null}
        <p className="muted" data-testid="public-patient-feedback-status">
          {props.status}
        </p>
      </section>
    </main>
  );
}

function ArcpOutcomePage(props: {
  status: string;
  outcomes: ArcpOutcomeView[];
  onAcknowledge: () => void;
}) {
  const releasedOutcome = props.outcomes.find(
    (outcome) => outcome.eventStatus === "released",
  );
  const hasReleasedOutcome = Boolean(releasedOutcome);
  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP outcome">
        <h2>ARCP outcome</h2>
        <button
          type="button"
          disabled={!hasReleasedOutcome}
          onClick={props.onAcknowledge}
        >
          Acknowledge ARCP outcome
        </button>
        {releasedOutcome ? (
          <p className="muted" data-testid="arcp-acknowledge-target">
            Will acknowledge {releasedOutcome.outcomeCode} ·{" "}
            {releasedOutcome.outcomeLabel} from{" "}
            {releasedOutcome.reviewDate.slice(0, 10)}.
          </p>
        ) : (
          <p className="muted">
            No released ARCP outcome is waiting for acknowledgement.
          </p>
        )}
        <p className="muted" data-testid="arcp-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP outcome list">
        <h2>Outcomes</h2>
        {props.outcomes.length === 0 ? (
          <p className="muted">No released ARCP outcomes yet.</p>
        ) : (
          <ol data-testid="arcp-outcome-list">
            {props.outcomes.map((outcome) => (
              <li key={outcome.arcpEventId}>
                <span>
                  {outcome.outcomeCode} · {outcome.outcomeLabel}
                </span>
                <small>
                  {outcome.reviewDate.slice(0, 10)} · {outcome.eventStatus}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArcpAppealPage(props: {
  status: string;
  appeals: ArcpAppealView[];
  onCreate: () => void;
}) {
  const hasAppeal = props.appeals.length > 0;
  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP appeal actions">
        <h2>ARCP appeal</h2>
        <button type="button" disabled={hasAppeal} onClick={props.onCreate}>
          Submit appeal intent
        </button>
        {hasAppeal ? (
          <p className="muted">
            An ARCP appeal intent has already been recorded.
          </p>
        ) : null}
        <p className="muted" data-testid="arcp-appeal-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP appeals">
        <h2>Appeals</h2>
        {props.appeals.length === 0 ? (
          <p className="muted">No ARCP appeals recorded.</p>
        ) : (
          <ol data-testid="arcp-appeal-list">
            {props.appeals.map((appeal) => (
              <li key={appeal.id}>
                <span>
                  {appeal.appealReason} · {appeal.status}
                </span>
                <small>
                  {appeal.raisedByUserId} · {appeal.raisedAt.slice(0, 19)}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArcpAppealReviewPage(props: {
  status: string;
  appeals: ArcpAppealView[];
  onResolve: () => void;
}) {
  const hasSubmittedAppeal = props.appeals.some(
    (appeal) => appeal.status === "submitted",
  );
  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP appeal review actions">
        <h2>ARCP appeal review</h2>
        <button
          type="button"
          disabled={!hasSubmittedAppeal}
          onClick={props.onResolve}
        >
          Resolve submitted appeal
        </button>
        {hasSubmittedAppeal ? null : (
          <p className="muted">
            No submitted ARCP appeal is waiting for resolution.
          </p>
        )}
        <p className="muted" data-testid="arcp-appeal-review-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP appeal review list">
        <h2>Appeals</h2>
        {props.appeals.length === 0 ? (
          <p className="muted">No ARCP appeals recorded.</p>
        ) : (
          <ol data-testid="arcp-appeal-review-list">
            {props.appeals.map((appeal) => (
              <li key={appeal.id}>
                <span>
                  {appeal.appealReason} · {appeal.status}
                </span>
                <small>
                  {appeal.outcomeNotes ?? appeal.raisedByUserId}
                  {appeal.resolvedAt
                    ? ` · ${appeal.resolvedAt.slice(0, 19)}`
                    : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArcpSchedulePage(props: {
  status: string;
  events: ArcpEventView[];
  onSchedule: () => void;
}) {
  const hasEvent = props.events.length > 0;
  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP scheduling actions">
        <h2>ARCP schedule</h2>
        <button type="button" disabled={hasEvent} onClick={props.onSchedule}>
          Schedule ARCP
        </button>
        {hasEvent ? (
          <p className="muted">An ARCP event has already been scheduled.</p>
        ) : null}
        <p className="muted" data-testid="arcp-schedule-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP scheduled events">
        <h2>Scheduled reviews</h2>
        {props.events.length === 0 ? (
          <p className="muted">No ARCP events scheduled.</p>
        ) : (
          <ol data-testid="arcp-event-list">
            {props.events.map((event) => (
              <li key={event.id}>
                <span>
                  {event.reviewDate.slice(0, 10)} · {event.status}
                </span>
                <small>
                  {event.reviewPeriodStart.slice(0, 10)} to{" "}
                  {event.reviewPeriodEnd.slice(0, 10)}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArcpAssignmentsPage(props: {
  status: string;
  assignments: ArcpReviewerAssignmentView[];
  onAssign: () => void;
}) {
  const hasAssignment = props.assignments.length > 0;
  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP assignment actions">
        <h2>ARCP assignments</h2>
        <button type="button" disabled={hasAssignment} onClick={props.onAssign}>
          Assign reviewer
        </button>
        {hasAssignment ? (
          <p className="muted">An ARCP reviewer assignment already exists.</p>
        ) : null}
        <p className="muted" data-testid="arcp-assignments-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP reviewer assignments">
        <h2>Reviewer assignments</h2>
        {props.assignments.length === 0 ? (
          <p className="muted">No ARCP reviewer assignments recorded.</p>
        ) : (
          <ol data-testid="arcp-assignment-list">
            {props.assignments.map((assignment) => (
              <li key={assignment.id}>
                <span>
                  {assignment.reviewerUserId} · {assignment.status}
                </span>
                <small>
                  {assignment.assignedByUserId} ·{" "}
                  {assignment.assignedAt.slice(0, 19)}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArcpAccessWindowsPage(props: {
  status: string;
  windows: ArcpAccessWindowView[];
  onGrant: () => void;
  onRevoke: () => void;
}) {
  const hasActiveWindow = props.windows.some(
    (window) => window.status === "active",
  );
  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP access window actions">
        <h2>ARCP access windows</h2>
        <button
          type="button"
          disabled={hasActiveWindow}
          onClick={props.onGrant}
        >
          Grant reviewer access
        </button>
        <button
          type="button"
          disabled={!hasActiveWindow}
          onClick={props.onRevoke}
        >
          Revoke active access
        </button>
        {hasActiveWindow ? (
          <p className="muted">An active ARCP access window already exists.</p>
        ) : null}
        <p className="muted" data-testid="arcp-access-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP access windows">
        <h2>Access windows</h2>
        {props.windows.length === 0 ? (
          <p className="muted">No ARCP access windows recorded.</p>
        ) : (
          <ol data-testid="arcp-access-list">
            {props.windows.map((window) => (
              <li key={window.id}>
                <span>
                  {window.userId} · {window.status}
                </span>
                <small>
                  {window.startsAt.slice(0, 10)} to {window.endsAt.slice(0, 10)}
                  {window.revokedAt
                    ? ` · revoked ${window.revokedAt.slice(0, 10)}`
                    : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArcpPreparationChecksPage(props: {
  status: string;
  checks: ArcpPreparationCheckView[];
  onGenerate: () => void;
}) {
  const hasChecks = props.checks.length > 0;
  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP preparation actions">
        <h2>ARCP preparation checks</h2>
        <button type="button" disabled={hasChecks} onClick={props.onGenerate}>
          Generate checks
        </button>
        {hasChecks ? (
          <p className="muted">
            ARCP preparation checks have already been generated.
          </p>
        ) : null}
        <p className="muted" data-testid="arcp-preparation-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP preparation checks">
        <h2>Checks</h2>
        {props.checks.length === 0 ? (
          <p className="muted">No ARCP preparation checks recorded.</p>
        ) : (
          <ol data-testid="arcp-preparation-list">
            {props.checks.map((check) => (
              <li key={`${check.arcpEventId}-${check.checkKey}`}>
                <span>
                  {check.checkKey} · {check.checkStatus}
                </span>
                <small>
                  {check.message ?? "No message"} ·{" "}
                  {check.generatedAt.slice(0, 19)}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function SupervisionPage(props: {
  status: string;
  reviewRequests: ReviewRequestView[];
  reports: SupervisorReportView[];
  relationships: SupervisorRelationshipView[];
  relationshipEvents: SupervisorRelationshipEventView[];
  pdpSummary: PdpReviewSummary | null;
  onRequestReview: () => void;
  onSubmitReport: () => void;
  onNominateSupervisor: () => void;
  onAcceptSupervisor: (relationshipId: string) => void;
  onExtendSupervisor: (relationshipId: string) => void;
  onChangeSupervisorRole: (relationshipId: string) => void;
  onEndSupervisor: (relationshipId: string) => void;
}) {
  const hasReviewRequest = props.reviewRequests.length > 0;
  const hasReport = props.reports.length > 0;
  const nominatedRelationship = props.relationships.find(
    (relationship) => relationship.status === "nominated",
  );
  const activeRelationship = [...props.relationships]
    .reverse()
    .find((relationship) => relationship.status === "active");
  return (
    <section className="grid">
      <section className="panel form" aria-label="Supervision actions">
        <h2>Supervision</h2>
        <button type="button" onClick={props.onNominateSupervisor}>
          Nominate supervisor
        </button>
        <button
          type="button"
          disabled={!nominatedRelationship}
          onClick={() =>
            nominatedRelationship
              ? props.onAcceptSupervisor(nominatedRelationship.id)
              : undefined
          }
        >
          Accept supervisor nomination
        </button>
        <button
          type="button"
          disabled={!activeRelationship}
          onClick={() =>
            activeRelationship
              ? props.onExtendSupervisor(activeRelationship.id)
              : undefined
          }
        >
          Extend active supervisor relationship
        </button>
        <button
          type="button"
          disabled={!activeRelationship}
          onClick={() =>
            activeRelationship
              ? props.onChangeSupervisorRole(activeRelationship.id)
              : undefined
          }
        >
          Change supervisor role
        </button>
        <button
          type="button"
          disabled={!activeRelationship}
          onClick={() =>
            activeRelationship
              ? props.onEndSupervisor(activeRelationship.id)
              : undefined
          }
        >
          End active supervisor relationship
        </button>
        <button
          type="button"
          disabled={hasReviewRequest}
          onClick={props.onRequestReview}
        >
          Request ESR review
        </button>
        <button
          type="button"
          disabled={!hasReviewRequest || hasReport}
          onClick={props.onSubmitReport}
        >
          Submit educational supervisor report
        </button>
        {hasReviewRequest ? (
          <p className="muted">An ESR review request already exists.</p>
        ) : null}
        {hasReviewRequest ? null : (
          <p className="muted">
            Create an ESR review request before submitting the report.
          </p>
        )}
        {hasReport ? (
          <p className="muted">
            An educational supervisor report has already been submitted.
          </p>
        ) : null}
        <p className="muted" data-testid="supervision-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Supervisor relationships">
        <h2>Supervisors</h2>
        {props.relationships.length === 0 ? (
          <p className="muted">No supervisor relationships recorded.</p>
        ) : (
          <ol data-testid="supervisor-relationship-list">
            {props.relationships.map((relationship) => (
              <li key={relationship.id}>
                <span>
                  {relationship.supervisorUserId} ·{" "}
                  {relationship.supervisorRole} · {relationship.status}
                </span>
                <small>
                  {relationship.startsOn ?? "No start"} to{" "}
                  {relationship.endsOn ?? "open-ended"}
                  {relationship.acceptedAt
                    ? ` · accepted ${relationship.acceptedAt.slice(0, 10)}`
                    : ""}
                  {relationship.endedAt
                    ? ` · ended ${relationship.endedAt.slice(0, 10)}`
                    : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Supervisor relationship events">
        <h2>Supervisor events</h2>
        {props.relationshipEvents.length === 0 ? (
          <p className="muted">No supervisor relationship events recorded.</p>
        ) : (
          <ol data-testid="supervisor-relationship-event-list">
            {props.relationshipEvents.map((event) => (
              <li key={event.id}>
                <span>
                  {event.eventType} · {event.actorUserId ?? "system"}
                </span>
                <small>
                  {event.eventAt.slice(0, 19)}
                  {event.notes ? ` · ${event.notes}` : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Review requests">
        <h2>Review requests</h2>
        {props.reviewRequests.length === 0 ? (
          <p className="muted">No review requests yet.</p>
        ) : (
          <ol data-testid="review-request-list">
            {props.reviewRequests.map((request) => (
              <li key={request.id}>
                <span>
                  {request.reviewType} · {request.status}
                </span>
                <small>{request.message ?? "No message"}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Supervisor reports">
        <h2>Supervisor reports</h2>
        {props.reports.length === 0 ? (
          <p className="muted">No supervisor reports yet.</p>
        ) : (
          <ol data-testid="supervisor-report-list">
            {props.reports.map((report) => (
              <li key={report.id}>
                <span>
                  {report.reportType} · {report.status}
                </span>
                <small>{report.submittedAt?.slice(0, 10) ?? "No date"}</small>
                {report.pdpSummary?.items.length ? (
                  <ol data-testid="supervisor-report-pdp-summary-list">
                    {report.pdpSummary.items.map((item) => (
                      <li key={item.id}>
                        <span>
                          {item.title} · {item.status}
                        </span>
                        <small>
                          Frozen PDP summary · {item.evidenceCount} evidence ·{" "}
                          {item.openActionCount} open actions ·{" "}
                          {item.reviewCount} reviews
                          {item.latestReviewComment
                            ? ` · ${item.latestReviewComment}`
                            : ""}
                        </small>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
      <PdpReviewSummaryPanel summary={props.pdpSummary} />
    </section>
  );
}

function ExportPage(props: {
  status: string;
  jobs: ExportJobView[];
  auditEvents: ExportAuditEventView[];
  onRequestExport: () => void;
  onRequestArcpPackExport: () => void;
  onRequestPortfolioZipExport: () => void;
  onRequestCsvReportExport: () => void;
  onRequestAuditLogExport: () => void;
  onCompleteExport: (
    exportType: "portfolio_pdf" | "portfolio_zip" | "csv_report" | "arcp_pack",
  ) => void;
}) {
  const hasPortfolioExport = props.jobs.some(
    (job) => job.exportType === "portfolio_pdf",
  );
  const hasPortfolioZipExport = props.jobs.some(
    (job) => job.exportType === "portfolio_zip",
  );
  const hasCsvReportExport = props.jobs.some(
    (job) => job.exportType === "csv_report",
  );
  const hasAuditLogExport = props.jobs.some(
    (job) => job.exportType === "audit_log",
  );
  const hasArcpPackExport = props.jobs.some(
    (job) => job.exportType === "arcp_pack",
  );
  const queuedExportTypes = new Set(
    props.jobs
      .filter((job) => job.status === "queued")
      .map((job) => job.exportType),
  );
  return (
    <section className="grid">
      <section className="panel form" aria-label="Export actions">
        <h2>Exports</h2>
        <button
          type="button"
          disabled={hasPortfolioExport}
          onClick={props.onRequestExport}
        >
          Request portfolio PDF export
        </button>
        <button
          type="button"
          disabled={hasPortfolioZipExport}
          onClick={props.onRequestPortfolioZipExport}
        >
          Request portfolio ZIP export
        </button>
        <button
          type="button"
          disabled={hasCsvReportExport}
          onClick={props.onRequestCsvReportExport}
        >
          Request CSV report export
        </button>
        <button
          type="button"
          disabled={hasAuditLogExport}
          onClick={props.onRequestAuditLogExport}
        >
          Request audit-log export
        </button>
        <button
          type="button"
          disabled={hasArcpPackExport}
          onClick={props.onRequestArcpPackExport}
        >
          Request ARCP pack export
        </button>
        <button
          type="button"
          disabled={!queuedExportTypes.has("portfolio_pdf")}
          onClick={() => props.onCompleteExport("portfolio_pdf")}
        >
          Complete portfolio PDF export
        </button>
        <button
          type="button"
          disabled={!queuedExportTypes.has("portfolio_zip")}
          onClick={() => props.onCompleteExport("portfolio_zip")}
        >
          Complete portfolio ZIP export
        </button>
        <button
          type="button"
          disabled={!queuedExportTypes.has("csv_report")}
          onClick={() => props.onCompleteExport("csv_report")}
        >
          Complete CSV report export
        </button>
        <button
          type="button"
          disabled={!queuedExportTypes.has("arcp_pack")}
          onClick={() => props.onCompleteExport("arcp_pack")}
        >
          Complete ARCP pack export
        </button>
        {hasPortfolioExport ? (
          <p className="muted">A portfolio export job already exists.</p>
        ) : null}
        {hasPortfolioZipExport ? (
          <p className="muted">A portfolio ZIP export job already exists.</p>
        ) : null}
        {hasCsvReportExport ? (
          <p className="muted">A CSV report export job already exists.</p>
        ) : null}
        {hasAuditLogExport ? (
          <p className="muted">An audit-log export job already exists.</p>
        ) : null}
        {hasArcpPackExport ? (
          <p className="muted">An ARCP pack export job already exists.</p>
        ) : null}
        <p className="muted" data-testid="export-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Export jobs">
        <h2>Export jobs</h2>
        {props.jobs.length === 0 ? (
          <p className="muted">No export jobs yet.</p>
        ) : (
          <ol data-testid="export-job-list">
            {props.jobs.map((job) => (
              <li key={job.id}>
                <span>
                  {job.exportType} · {job.status}
                </span>
                <small>
                  {job.resourceType}
                  {job.filters?.includedActivityCount != null
                    ? ` · ${job.filters.includedActivityCount} evidence`
                    : ""}
                  {job.filters?.includeAttachments
                    ? " · attachments included"
                    : ""}
                  {job.filters?.includeAuditTrail
                    ? " · audit trail included"
                    : ""}
                  {job.filters?.reportKey
                    ? ` · ${job.filters.reportKey}`
                    : ""}
                  {job.filters?.actions?.length
                    ? ` · ${job.filters.actions.join(", ")}`
                    : ""}
                  {job.filters?.packageStatus
                    ? ` · ${job.filters.packageStatus}`
                    : ""}
                  {job.file?.mimeType ? ` · ${job.file.mimeType}` : ""}
                  {job.file?.originalFilename
                    ? ` · ${job.file.originalFilename}`
                    : ""}
                  {job.file?.sha256Hash ? " · hashed" : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Export audit events">
        <h2>Audit events</h2>
        {props.auditEvents.length === 0 ? (
          <p className="muted">No export audit events yet.</p>
        ) : (
          <ol data-testid="export-audit-list">
            {props.auditEvents.map((event, index) => (
              <li key={`${event.actorUserId}-${event.resourceId}-${index}`}>
                <span>
                  {event.action} · {event.resourceType}
                </span>
                <small>{event.actorUserId}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function CompliancePassportPage(props: {
  status: string;
  passport: CompliancePassportView | null;
  onRefresh: () => void;
}) {
  const passport = props.passport;

  return (
    <section className="grid">
      <section className="panel form" aria-label="Compliance passport actions">
        <h2>Compliance passport</h2>
        <button type="button" onClick={props.onRefresh}>
          Refresh passport
        </button>
        <p className="muted" data-testid="compliance-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Compliance readiness">
        <h2>Readiness</h2>
        {passport ? (
          <div data-testid="compliance-readiness">
            <strong>{passport.readinessStatus}</strong>
            <small>Generated {passport.generatedAt.slice(0, 19)}</small>
            <small>
              Redaction {passport.redactionReady ? "cleared" : "blocked"}
            </small>
          </div>
        ) : (
          <p className="muted">No compliance passport loaded.</p>
        )}
      </section>
      <section className="panel" aria-label="Redaction readiness">
        <h2>Redaction readiness</h2>
        {!passport || passport.redactionBlockers.length === 0 ? (
          <p className="muted" data-testid="redaction-readiness-blockers">
            No redaction blockers.
          </p>
        ) : (
          <ol data-testid="redaction-readiness-blockers">
            {passport.redactionBlockers.map((blocker) => (
              <li key={blocker}>{blocker}</li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Mandatory evidence">
        <h2>Mandatory evidence</h2>
        {!passport || passport.mandatoryItems.length === 0 ? (
          <p className="muted">No mandatory evidence rules found.</p>
        ) : (
          <ol data-testid="mandatory-evidence-list">
            {passport.mandatoryItems.map((item) => (
              <li key={item.key}>
                <span>
                  {item.label} · {item.status}
                </span>
                <small>{item.evidenceCount} evidence items</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Certificates">
        <h2>Certificates</h2>
        {!passport || passport.certificates.length === 0 ? (
          <p className="muted">No certificates recorded.</p>
        ) : (
          <ol data-testid="certificate-list">
            {passport.certificates.map((certificate) => (
              <li
                key={`${certificate.name}-${certificate.expiresAt ?? "none"}`}
              >
                <span>
                  {certificate.name} · {certificate.status}
                </span>
                <small>{certificate.expiresAt ?? "No expiry"}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Exam results">
        <h2>Exam results</h2>
        {!passport || passport.examResults.length === 0 ? (
          <p className="muted">No exam results recorded.</p>
        ) : (
          <ol data-testid="exam-result-list">
            {passport.examResults.map((exam) => (
              <li key={`${exam.examName}-${exam.dietDate ?? "none"}`}>
                <span>
                  {exam.examName} · {exam.resultStatus}
                </span>
                <small>{exam.dietDate ?? "No diet date"}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Training time">
        <h2>Training time</h2>
        {!passport || passport.trainingTime.length === 0 ? (
          <p className="muted">No training time adjustments recorded.</p>
        ) : (
          <ol data-testid="training-time-list">
            {passport.trainingTime.map((record) => (
              <li key={`${record.recordType}-${record.startsOn ?? "none"}`}>
                <span>
                  {record.recordType} · {record.status}
                </span>
                <small>
                  {record.startsOn ?? "No start"} to {record.endsOn ?? "open"} ·{" "}
                  {record.percentage ?? 100}%
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function TrainingTimePage(props: {
  status: string;
  state: TrainingTimeStateView | null;
  onCreate: () => void;
}) {
  const records = props.state?.records ?? [];

  return (
    <section className="grid">
      <section className="panel form" aria-label="Training time actions">
        <h2>Training time</h2>
        <button
          type="button"
          disabled={records.length > 0}
          onClick={props.onCreate}
        >
          Record LTFT adjustment
        </button>
        {records.length > 0 ? (
          <p className="muted">A training-time record already exists.</p>
        ) : null}
        <p className="muted" data-testid="training-time-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Training time records">
        <h2>Records</h2>
        {records.length === 0 ? (
          <p className="muted">No training time records found.</p>
        ) : (
          <ol data-testid="training-time-record-list">
            {records.map((record) => (
              <li key={record.id}>
                <span>
                  {record.recordType} · {record.status}
                </span>
                <small>
                  {record.startsOn} to {record.endsOn ?? "open"} ·{" "}
                  {record.percentage}% · {record.reason ?? "No reason"}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArcpReadinessPage(props: {
  status: string;
  readiness: ArcpReadinessView | null;
  onRefresh: () => void;
}) {
  const readiness = props.readiness;

  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP readiness actions">
        <h2>ARCP readiness</h2>
        <button type="button" onClick={props.onRefresh}>
          Refresh readiness
        </button>
        <p className="muted" data-testid="arcp-readiness-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP readiness summary">
        <h2>Readiness status</h2>
        {readiness ? (
          <div data-testid="arcp-readiness-summary">
            <strong>{readiness.status}</strong>
            <small>Generated {readiness.generatedAt.slice(0, 19)}</small>
          </div>
        ) : (
          <p className="muted">No ARCP readiness loaded.</p>
        )}
      </section>
      <section className="panel" aria-label="ARCP evidence counts">
        <h2>Evidence counts</h2>
        {readiness ? (
          <ol data-testid="arcp-readiness-counts">
            <li>
              <span>Mandatory evidence</span>
              <small>
                {readiness.mandatoryComplete} of {readiness.mandatoryTotal}
              </small>
            </li>
            <li>
              <span>Exam results</span>
              <small>{readiness.examResultCount}</small>
            </li>
            <li>
              <span>Certificates</span>
              <small>{readiness.certificateCount}</small>
            </li>
            <li>
              <span>Training time</span>
              <small>{readiness.trainingTimeRecordCount}</small>
            </li>
          </ol>
        ) : (
          <p className="muted">No evidence counts loaded.</p>
        )}
      </section>
      <section className="panel" aria-label="ARCP blockers">
        <h2>Blockers</h2>
        {!readiness || readiness.blockers.length === 0 ? (
          <p className="muted" data-testid="arcp-readiness-blockers">
            No blockers.
          </p>
        ) : (
          <ol data-testid="arcp-readiness-blockers">
            {readiness.blockers.map((blocker) => (
              <li key={blocker}>{blocker}</li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="ARCP warnings">
        <h2>Warnings</h2>
        {!readiness || readiness.warnings.length === 0 ? (
          <p className="muted" data-testid="arcp-readiness-warnings">
            No warnings.
          </p>
        ) : (
          <ol data-testid="arcp-readiness-warnings">
            {readiness.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArcpOutcomeFormPage(props: {
  status: string;
  outcomeForm: ArcpOutcomeFormView | null;
  onRefresh: () => void;
  onSubmit: () => void;
  onSign: () => void;
  onRelease: () => void;
}) {
  const form = props.outcomeForm;
  const canSubmit = !form || form.formStatus === "draft";
  const canSign = form?.formStatus === "submitted" && !form.signed;
  const canRelease = Boolean(form?.signed) && !form?.released;
  const stageHint = canSubmit
    ? "Submit the outcome form before signing."
    : canSign
      ? "Sign the outcome form before release."
      : canRelease
        ? "Release the outcome form before trainee acknowledgement."
        : "Outcome form has been released.";

  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP outcome form actions">
        <h2>ARCP outcome form</h2>
        <button type="button" disabled={!canSubmit} onClick={props.onSubmit}>
          Submit outcome form
        </button>
        <button type="button" disabled={!canSign} onClick={props.onSign}>
          Sign outcome form
        </button>
        <button type="button" disabled={!canRelease} onClick={props.onRelease}>
          Release outcome form
        </button>
        <button type="button" onClick={props.onRefresh}>
          Refresh outcome form
        </button>
        <p className="muted" data-testid="arcp-form-stage-hint">
          {stageHint}
        </p>
        <p className="muted" data-testid="arcp-form-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP outcome form status">
        <h2>Form status</h2>
        {form ? (
          <div data-testid="arcp-form-summary">
            <strong>
              {form.formStatus} · {form.validationStatus}
            </strong>
            <small>
              Review {form.reviewDate.slice(0, 10)} · submission{" "}
              {form.formSubmissionId ?? "pending"}
            </small>
          </div>
        ) : (
          <p className="muted">No ARCP outcome form found.</p>
        )}
      </section>
      <section className="panel" aria-label="ARCP outcome">
        <h2>Outcome</h2>
        {form ? (
          <div data-testid="arcp-form-outcome">
            <strong>
              {form.outcomeCode} · {form.outcomeLabel}
            </strong>
            <small>{form.outcomeStatus}</small>
          </div>
        ) : (
          <p className="muted">No ARCP outcome recorded.</p>
        )}
      </section>
      <section className="panel" aria-label="ARCP signoff and release">
        <h2>Sign-off and release</h2>
        {form ? (
          <ol data-testid="arcp-form-signoff">
            <li>
              <span>Signed</span>
              <small>{form.signed ? "yes" : "no"}</small>
            </li>
            <li>
              <span>Released</span>
              <small>{form.released ? "yes" : "no"}</small>
            </li>
          </ol>
        ) : (
          <p className="muted">No sign-off state found.</p>
        )}
      </section>
    </section>
  );
}

function ArcpEvidencePackagePage(props: {
  status: string;
  evidencePackage: ArcpEvidencePackageView | null;
  pdpSummary: PdpReviewSummary | null;
  onRefresh: () => void;
}) {
  const evidencePackage = props.evidencePackage;

  return (
    <section className="grid">
      <section
        className="panel form"
        aria-label="ARCP evidence package actions"
      >
        <h2>ARCP evidence package</h2>
        <button type="button" onClick={props.onRefresh}>
          Refresh package
        </button>
        <p className="muted" data-testid="arcp-package-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP evidence package summary">
        <h2>Package status</h2>
        {evidencePackage ? (
          <div data-testid="arcp-package-summary">
            <strong>{evidencePackage.packageStatus}</strong>
            <small>
              Review {evidencePackage.reviewDate.slice(0, 10)} · generated{" "}
              {evidencePackage.generatedAt.slice(0, 19)}
            </small>
            <small>{evidencePackage.includedActivityIds.length} included</small>
          </div>
        ) : (
          <p className="muted" data-testid="arcp-package-empty">
            No frozen ARCP evidence package yet.
          </p>
        )}
      </section>
      <section className="panel" aria-label="ARCP included evidence">
        <h2>Included evidence</h2>
        {!evidencePackage || evidencePackage.includedActivities.length === 0 ? (
          <p className="muted">No evidence in the package.</p>
        ) : (
          <ol data-testid="arcp-package-activity-list">
            {evidencePackage.includedActivities.map((activity) => (
              <li key={activity.id}>
                <span>
                  {activity.title} · {activity.activityType}
                </span>
                <small>{activity.submissionStatus}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Frozen ARCP PDP summary">
        <h2>Frozen PDP summary</h2>
        {!evidencePackage?.pdpSummary?.items.length ? (
          <p className="muted">No PDP snapshot in this package.</p>
        ) : (
          <ol data-testid="arcp-package-pdp-summary-list">
            {evidencePackage.pdpSummary.items.map((item) => (
              <li key={item.id}>
                <span>
                  {item.title} · {item.status}
                </span>
                <small>
                  Frozen in package · {item.evidenceCount} evidence ·{" "}
                  {item.openActionCount} open actions · {item.reviewCount}{" "}
                  reviews
                  {item.latestReviewComment
                    ? ` · ${item.latestReviewComment}`
                    : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <PdpReviewSummaryPanel summary={props.pdpSummary} />
    </section>
  );
}

function ActivityRevisionHistoryPage(props: {
  status: string;
  activities: Activity[];
  revisions: ActivityRevision[];
  onRecordCorrection: (activityId: string) => void;
}) {
  const activity = props.activities[0];
  const revisions = activity
    ? props.revisions
        .filter((revision) => revision.activityId === activity.id)
        .sort((left, right) => right.revisionNumber - left.revisionNumber)
    : [];
  const hasRevision = revisions.length > 0;

  return (
    <section className="grid">
      <section className="panel form" aria-label="Activity revision actions">
        <h2>Activity revisions</h2>
        <button
          type="button"
          disabled={!activity || hasRevision}
          onClick={() => activity && props.onRecordCorrection(activity.id)}
        >
          Record activity correction
        </button>
        {hasRevision ? (
          <p className="muted">An activity correction revision already exists.</p>
        ) : null}
        <p className="muted" data-testid="activity-revision-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Activity revision subject">
        <h2>Activity</h2>
        {!activity ? (
          <p className="muted">No activity available for revision history.</p>
        ) : (
          <div data-testid="activity-revision-subject">
            <strong>{activity.title}</strong>
            <small>
              {activity.activityType} · {activity.submissionStatus} · redaction{" "}
              {activity.redactionStatus} · revisions {revisions.length}
            </small>
          </div>
        )}
      </section>
      <section className="panel" aria-label="Activity revision history">
        <h2>Revision history</h2>
        {revisions.length === 0 ? (
          <p className="muted">No activity revisions yet.</p>
        ) : (
          <ol data-testid="activity-revision-list">
            {revisions.map((revision) => (
              <li key={revision.id}>
                <span>
                  {revision.changeType} #{revision.revisionNumber}
                </span>
                <small>
                  {revision.changeReason ?? "No reason"} · changed by{" "}
                  {revision.changedByUserId} ·{" "}
                  {revision.createdAt.slice(0, 19)}
                </small>
                <small>
                  before {revisionSnapshotSummary(revision.before)} · after{" "}
                  {revisionSnapshotSummary(revision.after)}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function revisionSnapshotSummary(snapshot: Record<string, unknown>) {
  const title = typeof snapshot.title === "string" ? snapshot.title : "activity";
  const summary =
    typeof snapshot.summary === "string" ? snapshot.summary : "no summary";
  const redactionStatus =
    typeof snapshot.redactionStatus === "string"
      ? ` · redaction ${snapshot.redactionStatus}`
      : "";

  return `${title} · ${summary}${redactionStatus}`;
}

function ActivityCurriculumMappingsPage(props: {
  status: string;
  activities: Activity[];
  mappings: ActivityCurriculumMapping[];
  onAddMapping: (activityId: string) => void;
}) {
  const activity = props.activities[0];
  const mappings = activity
    ? props.mappings
        .filter((mapping) => mapping.activityId === activity.id)
        .sort((left, right) =>
          left.curriculumNodeId.localeCompare(right.curriculumNodeId),
        )
    : [];
  const hasMapping = mappings.length > 0;

  return (
    <section className="grid">
      <section className="panel form" aria-label="Activity mapping actions">
        <h2>Activity mappings</h2>
        <button
          type="button"
          disabled={!activity || hasMapping}
          onClick={() => activity && props.onAddMapping(activity.id)}
        >
          Add activity curriculum mapping
        </button>
        {hasMapping ? (
          <p className="muted">An activity curriculum mapping already exists.</p>
        ) : null}
        <p className="muted" data-testid="activity-mapping-row-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Activity mapping subject">
        <h2>Activity</h2>
        {!activity ? (
          <p className="muted">No activity available for curriculum mapping.</p>
        ) : (
          <div data-testid="activity-mapping-row-subject">
            <strong>{activity.title}</strong>
            <small>
              {activity.activityType} · curriculum{" "}
              {activity.curriculumNodeIds.join(", ") || "none"} · mapping rows{" "}
              {mappings.length}
            </small>
          </div>
        )}
      </section>
      <section className="panel" aria-label="Activity mapping rows">
        <h2>Mapping rows</h2>
        {mappings.length === 0 ? (
          <p className="muted">No activity curriculum mappings yet.</p>
        ) : (
          <ol data-testid="activity-mapping-row-list">
            {mappings.map((mapping) => (
              <li key={mapping.id}>
                <span>
                  {mapping.curriculumNodeId} · {mapping.status}
                </span>
                <small>
                  {mapping.mappingSource} · confidence{" "}
                  {mapping.confidence ?? "unknown"} ·{" "}
                  {mapping.curriculumVersionId}
                </small>
                <small>
                  mapped by {mapping.mappedByUserId ?? "unknown"}
                  {mapping.verifiedByUserId
                    ? ` · verified by ${mapping.verifiedByUserId}`
                    : ""}
                  {mapping.notes ? ` · ${mapping.notes}` : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ActivityAiCheckPage(props: {
  status: string;
  activities: Activity[];
  redactionFindings: AiRedactionFindingView[];
  onRunRedactionScan: () => void;
  onReviewRedactionFinding: (
    status: "accepted" | "false_positive" | "human_approved",
  ) => void;
}) {
  const activity = props.activities[0];
  const openFinding = props.redactionFindings.find(
    (finding) => finding.status === "open",
  );
  const hasFinding = props.redactionFindings.length > 0;

  return (
    <section className="grid">
      <section className="panel form" aria-label="Activity AI check actions">
        <h2>Activity AI check</h2>
        <button
          type="button"
          disabled={hasFinding}
          onClick={props.onRunRedactionScan}
        >
          Run activity AI check
        </button>
        <button
          type="button"
          disabled={!openFinding}
          onClick={() => props.onReviewRedactionFinding("accepted")}
        >
          Accept activity redaction finding
        </button>
        <button
          type="button"
          disabled={!openFinding}
          onClick={() => props.onReviewRedactionFinding("human_approved")}
        >
          Human approve activity redaction
        </button>
        {hasFinding ? (
          <p className="muted">An activity AI check already exists.</p>
        ) : null}
        <p className="muted" data-testid="activity-ai-check-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Activity AI check subject">
        <h2>Activity</h2>
        {!activity ? (
          <p className="muted">No activity available for AI check.</p>
        ) : (
          <div data-testid="activity-ai-check-subject">
            <strong>{activity.title}</strong>
            <small>
              {activity.activityType} · redaction {activity.redactionStatus} ·{" "}
              curriculum mappings {activity.curriculumNodeIds.length}
            </small>
            {activity.curriculumNodeIds.length > 0 ? (
              <small>{activity.curriculumNodeIds.join(", ")}</small>
            ) : null}
          </div>
        )}
      </section>
      <section className="panel" aria-label="Activity AI findings">
        <h2>Findings</h2>
        {props.redactionFindings.length === 0 ? (
          <p className="muted">No activity AI findings yet.</p>
        ) : (
          <ol data-testid="activity-ai-finding-list">
            {props.redactionFindings.map((finding) => (
              <li key={finding.id}>
                <span>
                  {finding.findingType} · {finding.severity} · {finding.status}
                </span>
                <small>
                  {finding.suggestedReplacement} · {finding.activityId}
                </small>
                {finding.reviewedByUserId ? (
                  <small>
                    {finding.reviewedByUserId}
                    {finding.reviewedAt
                      ? ` · ${finding.reviewedAt.slice(0, 19)}`
                      : ""}
                  </small>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ActivitySuggestedMappingsPage(props: {
  status: string;
  activities: Activity[];
  suggestions: AiSuggestionView[];
  onCreateSuggestion: () => void;
  onAcceptSuggestion: () => void;
}) {
  const activity = props.activities[0];
  const mappingSuggestions = props.suggestions.filter(
    (suggestion) => suggestion.suggestionType === "mapping",
  );
  const hasMappingSuggestion = mappingSuggestions.length > 0;
  const hasPendingMappingSuggestion = mappingSuggestions.some(
    (suggestion) => suggestion.status === "pending",
  );

  return (
    <section className="grid">
      <section className="panel form" aria-label="Suggested mapping actions">
        <h2>Suggested mappings</h2>
        <button
          type="button"
          disabled={hasMappingSuggestion}
          onClick={props.onCreateSuggestion}
        >
          Create activity mapping suggestion
        </button>
        <button
          type="button"
          disabled={!hasPendingMappingSuggestion}
          onClick={props.onAcceptSuggestion}
        >
          Accept activity mapping suggestion
        </button>
        {hasMappingSuggestion ? (
          <p className="muted">An activity mapping suggestion already exists.</p>
        ) : null}
        <p className="muted" data-testid="activity-mapping-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Suggested mapping activity">
        <h2>Activity</h2>
        {!activity ? (
          <p className="muted">No activity available for suggested mapping.</p>
        ) : (
          <div data-testid="activity-mapping-subject">
            <strong>{activity.title}</strong>
            <small>
              {activity.activityType} · curriculum mappings{" "}
              {activity.curriculumNodeIds.length}
              {activity.curriculumNodeIds.length > 0
                ? ` · curriculum ${activity.curriculumNodeIds.join(", ")}`
                : ""}
            </small>
          </div>
        )}
      </section>
      <section className="panel" aria-label="Suggested mapping suggestions">
        <h2>Mapping suggestions</h2>
        {mappingSuggestions.length === 0 ? (
          <p className="muted">No activity mapping suggestions yet.</p>
        ) : (
          <ol data-testid="activity-mapping-suggestion-list">
            {mappingSuggestions.map((suggestion) => (
              <li key={suggestion.id}>
                <span>
                  {suggestion.suggestionType} · {suggestion.status}
                </span>
                <small>
                  {suggestion.label} · confidence {suggestion.confidence}
                </small>
                {suggestion.reviewedByUserId ? (
                  <small>
                    review {suggestion.reviewedByUserId} ·{" "}
                    {suggestion.reviewedAt ?? "no timestamp"}
                  </small>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function PdpCurriculumMappingsPage(props: {
  status: string;
  items: PdpItem[];
  mappings: PdpCurriculumMapping[];
  onAddMapping: () => void;
}) {
  const item = props.items[0];
  const mappings = item
    ? props.mappings
        .filter((mapping) => mapping.pdpItemId === item.id)
        .sort((left, right) =>
          left.curriculumNodeId.localeCompare(right.curriculumNodeId),
        )
    : [];
  const hasMapping = mappings.length > 0;

  return (
    <section className="grid">
      <section className="panel form" aria-label="PDP mapping actions">
        <h2>PDP mappings</h2>
        <button
          type="button"
          disabled={!item || hasMapping}
          onClick={props.onAddMapping}
        >
          Add PDP curriculum mapping
        </button>
        {hasMapping ? (
          <p className="muted">A PDP curriculum mapping already exists.</p>
        ) : null}
        <p className="muted" data-testid="pdp-mapping-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="PDP mapping subject">
        <h2>PDP goal</h2>
        {!item ? (
          <p className="muted">No PDP goal available for curriculum mapping.</p>
        ) : (
          <div data-testid="pdp-mapping-subject">
            <strong>{item.title}</strong>
            <small>
              {item.status} · priority {item.priority} · curriculum{" "}
              {item.curriculumNodeIds.join(", ") || "none"} · mappings{" "}
              {mappings.length}
            </small>
            {item.objective ? <small>{item.objective}</small> : null}
          </div>
        )}
      </section>
      <section className="panel" aria-label="PDP mapping rows">
        <h2>Mapping rows</h2>
        {mappings.length === 0 ? (
          <p className="muted">No PDP curriculum mappings yet.</p>
        ) : (
          <ol data-testid="pdp-mapping-list">
            {mappings.map((mapping) => (
              <li key={mapping.id}>
                <span>
                  {mapping.curriculumNodeId} · {mapping.status}
                </span>
                <small>
                  mapped by {mapping.mappedByUserId ?? "unknown"} · source{" "}
                  {String(mapping.metadata?.source ?? "unknown")}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function PdpReviewSummaryPanel(props: { summary: PdpReviewSummary | null }) {
  return (
    <section className="panel" aria-label="PDP review summary">
      <h2>PDP review summary</h2>
      {!props.summary || props.summary.items.length === 0 ? (
        <p className="muted">No active or achieved PDP goals.</p>
      ) : (
        <ol data-testid="pdp-review-summary-list">
          {props.summary.items.map((item) => (
            <li key={item.id}>
              <span>
                {item.title} · {item.status}
              </span>
              <small>
                {item.evidenceCount} evidence · {item.openActionCount} open
                actions · {item.reviewCount} reviews
                {item.latestReviewComment
                  ? ` · ${item.latestReviewComment}`
                  : ""}
              </small>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function ArcpReviewerNotesPage(props: {
  status: string;
  notes: ArcpReviewerNoteView[];
  onCreate: () => void;
}) {
  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP reviewer note actions">
        <h2>ARCP reviewer notes</h2>
        <button type="button" onClick={props.onCreate}>
          Add panel note
        </button>
        <p className="muted" data-testid="arcp-notes-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP reviewer notes">
        <h2>Notes</h2>
        {props.notes.length === 0 ? (
          <p className="muted">No reviewer notes recorded.</p>
        ) : (
          <ol data-testid="arcp-reviewer-note-list">
            {props.notes.map((note) => (
              <li key={note.id}>
                <span>
                  {note.noteText} · {note.visibility}
                </span>
                <small>
                  {note.reviewerUserId} · {note.createdAt.slice(0, 19)}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArcpActionItemsPage(props: {
  status: string;
  actionItems: ArcpActionItemView[];
  onCreate: () => void;
  onComplete: () => void;
}) {
  const hasOpenActionItem = props.actionItems.some(
    (item) => item.status === "open",
  );
  const hasActionItem = props.actionItems.length > 0;
  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP action item actions">
        <h2>ARCP action items</h2>
        <button type="button" disabled={hasActionItem} onClick={props.onCreate}>
          Add action item
        </button>
        <button
          type="button"
          disabled={!hasOpenActionItem}
          onClick={props.onComplete}
        >
          Complete open action item
        </button>
        {hasActionItem ? (
          <p className="muted">An ARCP action item already exists.</p>
        ) : null}
        {hasOpenActionItem ? null : (
          <p className="muted">
            No open ARCP action item is waiting for completion.
          </p>
        )}
        <p className="muted" data-testid="arcp-action-items-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP action items">
        <h2>Action items</h2>
        {props.actionItems.length === 0 ? (
          <p className="muted">No ARCP action items recorded.</p>
        ) : (
          <ol data-testid="arcp-action-item-list">
            {props.actionItems.map((item) => (
              <li key={item.id}>
                <span>
                  {item.title} · {item.status}
                </span>
                <small>
                  {item.assignedToUserId}
                  {item.dueDate ? ` · ${item.dueDate}` : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArcpProfilePromptsPage(props: {
  status: string;
  prompts: ArcpActionItemView[];
  onCreate: () => void;
  onComplete: () => void;
}) {
  const hasOpenPrompt = props.prompts.some(
    (prompt) => prompt.status === "open",
  );
  const hasPrompt = props.prompts.length > 0;
  return (
    <section className="grid">
      <section className="panel form" aria-label="ARCP profile prompt actions">
        <h2>ARCP profile prompts</h2>
        <button type="button" disabled={hasPrompt} onClick={props.onCreate}>
          Create profile prompts
        </button>
        <button
          type="button"
          disabled={!hasOpenPrompt}
          onClick={props.onComplete}
        >
          Complete open prompt
        </button>
        {hasPrompt ? (
          <p className="muted">
            ARCP profile prompts have already been created.
          </p>
        ) : null}
        <p className="muted" data-testid="arcp-profile-prompts-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="ARCP profile prompts">
        <h2>Profile and folder prompts</h2>
        {props.prompts.length === 0 ? (
          <p className="muted">No ARCP profile prompts recorded.</p>
        ) : (
          <ol data-testid="arcp-profile-prompt-list">
            {props.prompts.map((prompt) => (
              <li key={prompt.id}>
                <span>
                  {prompt.title} · {prompt.status}
                </span>
                <small>
                  {prompt.assignedToUserId}
                  {prompt.dueDate ? ` · ${prompt.dueDate}` : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function NotificationsPage(props: {
  status: string;
  notifications: NotificationView[];
  templates: NotificationTemplateView[];
  onCreate: () => void;
  onDeliver: () => void;
  onRead: () => void;
}) {
  const hasReadableNotification = props.notifications.some((notification) =>
    ["unread", "sent"].includes(notification.status),
  );
  const hasPendingDelivery = props.notifications.some(
    (notification) => notification.status === "unread",
  );
  const hasArcpPromptNotification = props.notifications.some(
    (notification) => notification.notificationType === "arcp.profile_prompt",
  );
  return (
    <section className="grid">
      <section className="panel form" aria-label="Notification actions">
        <h2>Notifications</h2>
        <button
          type="button"
          disabled={hasArcpPromptNotification}
          onClick={props.onCreate}
        >
          Create ARCP prompt notifications
        </button>
        <button
          type="button"
          disabled={!hasPendingDelivery}
          onClick={props.onDeliver}
        >
          Deliver due notifications
        </button>
        <button
          type="button"
          disabled={!hasReadableNotification}
          onClick={props.onRead}
        >
          Mark delivered notification read
        </button>
        {hasArcpPromptNotification ? (
          <p className="muted">
            ARCP prompt notifications have already been created.
          </p>
        ) : null}
        {hasPendingDelivery ? null : (
          <p className="muted">
            No pending notifications are waiting for delivery.
          </p>
        )}
        <p className="muted" data-testid="notifications-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Notifications">
        <h2>Notification centre</h2>
        {props.notifications.length === 0 ? (
          <p className="muted">No notifications recorded.</p>
        ) : (
          <ol data-testid="notification-list">
            {props.notifications.map((notification) => (
              <li key={notification.id}>
                <span>
                  {notification.title} · {notification.status}
                </span>
                <small>
                  {notification.channel} ·{" "}
                  {notification.templateKey ?? notification.notificationType} ·{" "}
                  {notification.subject ?? notification.title} ·{" "}
                  {notification.recipientEmail ??
                    notification.recipientPhone ??
                    "user"}{" "}
                  · {notification.sentAt ? "sent" : "not sent"}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Notification templates">
        <h2>Templates</h2>
        {props.templates.length === 0 ? (
          <p className="muted">No notification templates recorded.</p>
        ) : (
          <ol data-testid="notification-template-list">
            {props.templates.map((template) => (
              <li key={template.id}>
                <span>
                  {template.key} · {template.channel}
                </span>
                <small>
                  {template.subjectTemplate} · {template.status}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function AdminNotificationsPage(props: {
  status: string;
  notifications: NotificationView[];
  events: WorkflowEventView[];
  onDeliver: () => void;
  onRead: () => void;
  onRetry: () => void;
}) {
  const hasFailedNotification = props.notifications.some(
    (notification) => notification.status === "failed",
  );
  const hasUnreadNotification = props.notifications.some(
    (notification) => notification.status !== "read",
  );
  const hasPendingDelivery = props.notifications.some(
    (notification) => notification.status === "pending",
  );
  const notificationIds = new Set(
    props.notifications.map((notification) => notification.id),
  );
  const deliveryEvents = props.events.filter(
    (event) =>
      event.workflowKey === "notification_delivery" &&
      notificationIds.has(event.resourceId),
  );

  return (
    <section className="grid">
      <section className="panel form" aria-label="Admin notification actions">
        <h2>Admin notification actions</h2>
        <button
          type="button"
          disabled={!hasPendingDelivery}
          onClick={props.onDeliver}
        >
          Deliver admin notifications
        </button>
        <button
          type="button"
          disabled={!hasFailedNotification}
          onClick={props.onRetry}
        >
          Retry failed admin notification
        </button>
        <button
          type="button"
          disabled={!hasUnreadNotification}
          onClick={props.onRead}
        >
          Mark admin notification read
        </button>
        {hasPendingDelivery ? null : (
          <p className="muted">
            No pending admin notifications are waiting for delivery.
          </p>
        )}
        <p className="muted" data-testid="admin-notifications-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Admin notifications">
        <h2>Admin notifications</h2>
        {props.notifications.length === 0 ? (
          <p className="muted">No admin notifications recorded.</p>
        ) : (
          <ol data-testid="admin-notification-list">
            {props.notifications.map((notification) => (
              <li key={notification.id}>
                <span>
                  {notification.title} · {notification.status}
                </span>
                <small>
                  {notification.channel} ·{" "}
                  {notification.templateKey ?? notification.notificationType} ·{" "}
                  {notification.body ??
                    notification.subject ??
                    notification.title}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section
        className="panel"
        aria-label="Admin notification delivery history"
      >
        <h2>Delivery history</h2>
        {deliveryEvents.length === 0 ? (
          <p className="muted">No admin delivery events recorded.</p>
        ) : (
          <ol data-testid="admin-notification-delivery-history">
            {deliveryEvents.map((event) => (
              <li key={event.id}>
                <span>
                  {event.eventType} · {event.workflowKey}
                </span>
                <small>
                  {event.resourceType} · {event.resourceId}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function AdminNotificationTemplatesPage(props: {
  status: string;
  templates: NotificationTemplateView[];
  onSave: (template: NotificationTemplateUpdate) => void;
}) {
  const firstTemplate = props.templates[0];
  const [selectedId, setSelectedId] = useState(firstTemplate?.id ?? "");
  const selectedTemplate =
    props.templates.find((template) => template.id === selectedId) ??
    firstTemplate;
  const [subjectTemplate, setSubjectTemplate] = useState(
    selectedTemplate?.subjectTemplate ?? "",
  );
  const [bodyTemplate, setBodyTemplate] = useState(
    selectedTemplate?.bodyTemplate ?? "",
  );
  const [status, setStatus] = useState(selectedTemplate?.status ?? "active");
  const templateMissingContent =
    subjectTemplate.trim() === "" || bodyTemplate.trim() === "";

  useEffect(() => {
    if (!selectedTemplate) return;
    setSelectedId(selectedTemplate.id);
    setSubjectTemplate(selectedTemplate.subjectTemplate);
    setBodyTemplate(selectedTemplate.bodyTemplate);
    setStatus(selectedTemplate.status);
  }, [selectedTemplate?.id]);

  return (
    <section className="grid">
      <section
        className="panel form"
        aria-label="Admin notification template actions"
      >
        <h2>Notification templates</h2>
        {selectedTemplate ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              props.onSave({
                key: selectedTemplate.key,
                channel: selectedTemplate.channel,
                subjectTemplate: subjectTemplate.trim(),
                bodyTemplate: bodyTemplate.trim(),
                status,
              });
            }}
          >
            <label>
              Template
              <select
                value={selectedTemplate.id}
                onChange={(event) => {
                  const nextTemplate = props.templates.find(
                    (template) => template.id === event.currentTarget.value,
                  );
                  setSelectedId(event.currentTarget.value);
                  setSubjectTemplate(nextTemplate?.subjectTemplate ?? "");
                  setBodyTemplate(nextTemplate?.bodyTemplate ?? "");
                  setStatus(nextTemplate?.status ?? "active");
                }}
              >
                {props.templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.key} · {template.channel}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Subject template
              <input
                value={subjectTemplate}
                onChange={(event) =>
                  setSubjectTemplate(event.currentTarget.value)
                }
              />
            </label>
            <label>
              Body template
              <textarea
                value={bodyTemplate}
                onChange={(event) => setBodyTemplate(event.currentTarget.value)}
              />
            </label>
            <label>
              Status
              <select
                value={status}
                onChange={(event) => setStatus(event.currentTarget.value)}
              >
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
            </label>
            <div data-testid="notification-template-preview">
              <strong>Preview</strong>
              <p>{previewNotificationTemplate(subjectTemplate)}</p>
              <p>{previewNotificationTemplate(bodyTemplate)}</p>
            </div>
            <button type="submit" disabled={templateMissingContent}>
              Save notification template
            </button>
            {templateMissingContent ? (
              <p className="muted">Subject and body templates are required.</p>
            ) : null}
          </form>
        ) : null}
        <p className="muted" data-testid="notification-templates-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Admin notification templates">
        <h2>Templates</h2>
        {props.templates.length === 0 ? (
          <p className="muted">No notification templates recorded.</p>
        ) : (
          <ol data-testid="admin-notification-template-list">
            {props.templates.map((template) => (
              <li key={template.id}>
                <span>
                  {template.key} · {template.channel}
                </span>
                <small>
                  {template.subjectTemplate} · {template.bodyTemplate} ·{" "}
                  {template.status}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function previewNotificationTemplate(template: string) {
  return template
    .replaceAll("{{title}}", "Update profile before ARCP")
    .replaceAll("{{body}}", "Complete before 2026-09-24.");
}

function NotificationPreferencesPage(props: {
  status: string;
  preferences: NotificationPreferenceView[];
  onDisable: () => void;
  onEnable: () => void;
  onSmsDigest: () => void;
}) {
  const arcpPreference = props.preferences.find(
    (preference) => preference.notificationType === "arcp.profile_prompt",
  );
  const arcpInAppDisabled = arcpPreference
    ? !arcpPreference.inAppEnabled
    : false;
  const arcpSmsDailyDigestEnabled = Boolean(
    arcpPreference?.smsEnabled && arcpPreference.digestFrequency === "daily",
  );
  return (
    <section className="grid">
      <section
        className="panel form"
        aria-label="Notification preference actions"
      >
        <h2>Notification settings</h2>
        <button
          type="button"
          disabled={arcpInAppDisabled}
          onClick={props.onDisable}
        >
          Disable ARCP in-app
        </button>
        <button
          type="button"
          disabled={Boolean(arcpPreference?.inAppEnabled)}
          onClick={props.onEnable}
        >
          Enable ARCP in-app
        </button>
        <button
          type="button"
          disabled={arcpSmsDailyDigestEnabled}
          onClick={props.onSmsDigest}
        >
          Enable ARCP SMS daily digest
        </button>
        {arcpInAppDisabled ? (
          <p className="muted">
            ARCP in-app notifications are already disabled.
          </p>
        ) : null}
        {arcpPreference?.inAppEnabled ? (
          <p className="muted">
            ARCP in-app notifications are already enabled.
          </p>
        ) : null}
        {arcpSmsDailyDigestEnabled ? (
          <p className="muted">ARCP SMS daily digest is already enabled.</p>
        ) : null}
        <p className="muted" data-testid="notification-preferences-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Notification preferences">
        <h2>Preferences</h2>
        {props.preferences.length === 0 ? (
          <p className="muted">No notification preferences recorded.</p>
        ) : (
          <ol data-testid="notification-preference-list">
            {props.preferences.map((preference) => (
              <li key={preference.id}>
                <span>
                  {preference.notificationType} ·{" "}
                  {preference.inAppEnabled ? "in-app on" : "in-app off"}
                </span>
                <small>
                  {preference.emailEnabled ? "email on" : "email off"} ·{" "}
                  {preference.smsEnabled ? "sms on" : "sms off"} ·{" "}
                  {preference.digestFrequency} digest · {preference.status}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function AdminNotificationPreferencesPage(props: {
  status: string;
  preferences: NotificationPreferenceView[];
  onSmsDigest: () => void;
}) {
  const arcpPreference = props.preferences.find(
    (preference) => preference.notificationType === "arcp.blocker_escalation",
  );
  const arcpSmsWeeklyDigestEnabled = Boolean(
    arcpPreference?.smsEnabled && arcpPreference.digestFrequency === "weekly",
  );
  return (
    <section className="grid">
      <section
        className="panel form"
        aria-label="Admin notification preference actions"
      >
        <h2>Admin notification settings</h2>
        <button
          type="button"
          disabled={arcpSmsWeeklyDigestEnabled}
          onClick={props.onSmsDigest}
        >
          Enable admin SMS weekly digest
        </button>
        {arcpSmsWeeklyDigestEnabled ? (
          <p className="muted">Admin SMS weekly digest is already enabled.</p>
        ) : null}
        <p
          className="muted"
          data-testid="admin-notification-preferences-api-status"
        >
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Admin notification preferences">
        <h2>Admin preferences</h2>
        {props.preferences.length === 0 ? (
          <p className="muted">No admin notification preferences recorded.</p>
        ) : (
          <ol data-testid="admin-notification-preference-list">
            {props.preferences.map((preference) => (
              <li key={preference.id}>
                <span>
                  {preference.notificationType} ·{" "}
                  {preference.inAppEnabled ? "in-app on" : "in-app off"}
                </span>
                <small>
                  {preference.emailEnabled ? "email on" : "email off"} ·{" "}
                  {preference.smsEnabled ? "sms on" : "sms off"} ·{" "}
                  {preference.digestFrequency} digest · {preference.status}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ReminderGenerationPage(props: {
  status: string;
  notifications: NotificationView[];
  onGenerate: () => void;
}) {
  const reminders = props.notifications.filter((notification) =>
    [
      "assessment.reminder",
      "supervision.report_due",
      "certificate.expiry",
      "msf.response_reminder",
      "patient_feedback.response_reminder",
      "pdp.action",
      "arcp.scheduled",
      "arcp.profile_prompt",
    ].includes(notification.notificationType),
  );
  const hasPatientFeedbackReminder = reminders.some(
    (notification) =>
      notification.notificationType === "patient_feedback.response_reminder",
  );

  return (
    <section className="grid">
      <section className="panel form" aria-label="Reminder actions">
        <h2>Reminders</h2>
        <button
          type="button"
          disabled={hasPatientFeedbackReminder}
          onClick={props.onGenerate}
        >
          Generate due reminders
        </button>
        {hasPatientFeedbackReminder ? (
          <p className="muted">
            Patient feedback reminders have already been generated.
          </p>
        ) : null}
        <p className="muted" data-testid="reminders-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Reminder notifications">
        <h2>Generated reminders</h2>
        {reminders.length === 0 ? (
          <p className="muted">No reminders generated.</p>
        ) : (
          <ol data-testid="reminder-list">
            {reminders.map((notification) => (
              <li key={notification.id}>
                <span>
                  {notification.notificationType} · {notification.status}
                </span>
                <small>{notification.title}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function TaskCentrePage(props: {
  status: string;
  tasks: TaskView[];
  events: WorkflowEventView[];
  rules: WorkflowRuleView[];
  onCreate: () => void;
  onComplete: () => void;
}) {
  const hasOpenTask = props.tasks.some((task) => task.status === "open");
  return (
    <section className="grid">
      <section className="panel form" aria-label="Task actions">
        <h2>Tasks</h2>
        <button
          type="button"
          disabled={props.tasks.length > 0}
          onClick={props.onCreate}
        >
          Create tasks from reminders
        </button>
        <button
          type="button"
          disabled={!hasOpenTask}
          onClick={props.onComplete}
        >
          Complete open task
        </button>
        {props.tasks.length > 0 ? (
          <p className="muted">Workflow tasks have already been created.</p>
        ) : null}
        <p className="muted" data-testid="tasks-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Task centre">
        <h2>Task centre</h2>
        {props.tasks.length === 0 ? (
          <p className="muted">No workflow tasks recorded.</p>
        ) : (
          <ol data-testid="task-list">
            {props.tasks.map((task) => (
              <li key={task.id}>
                <span>
                  {task.title} · {task.status}
                </span>
                <small>
                  {task.taskType} · {task.priority} · {task.assignedToUserId}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Workflow rules">
        <h2>Workflow rules</h2>
        {props.rules.length === 0 ? (
          <p className="muted">No workflow rules recorded.</p>
        ) : (
          <ol data-testid="workflow-rule-list">
            {props.rules.map((rule) => (
              <li key={rule.id}>
                <span>
                  {rule.ruleKey} · {rule.status}
                </span>
                <small>{rule.triggerEventType}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Workflow events">
        <h2>Workflow events</h2>
        {props.events.length === 0 ? (
          <p className="muted">No workflow events recorded.</p>
        ) : (
          <ol data-testid="workflow-event-list">
            {props.events.map((event) => (
              <li key={event.id}>
                <span>
                  {event.eventType} · {event.workflowKey}
                </span>
                <small>
                  {event.resourceType} · {event.resourceId}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ImportAdminPage(props: {
  status: string;
  state: ImportAdminStateView | null;
  onRunImport: () => void;
  onRunFailedImport: () => void;
  onUpdateMappingTemplate: () => void;
  onUploadStagedImport: () => void;
  onValidateStagedImport: () => void;
  onCompleteStagedImport: () => void;
  onRollbackImport: () => void;
  onUpdateRetentionPolicy: () => void;
  onReadOnly: () => void;
}) {
  const state = props.state;
  const hasImportBatch = Boolean(state && state.batches.length > 0);
  const hasImportError = Boolean(state && state.errorRows.length > 0);
  const hasStagedImport = Boolean(
    state?.rows.some((row) => row.sourceIdentifier === "legacy-staged-001"),
  );
  const hasUploadedImport = Boolean(
    state?.batches.some((batch) => batch.status === "uploaded"),
  );
  const hasReadyImport = Boolean(
    state?.batches.some((batch) => batch.status === "ready"),
  );
  const hasCompletedImport = Boolean(
    state?.batches.some((batch) => batch.status === "completed"),
  );
  const isReadOnly = state?.portfolioStatus === "read_only";

  return (
    <section className="grid">
      <section className="panel form" aria-label="Import actions">
        <h2>Imports and migration</h2>
        <button
          type="button"
          disabled={hasImportBatch}
          onClick={props.onRunImport}
        >
          Run legacy import
        </button>
        <button
          type="button"
          disabled={hasImportError}
          onClick={props.onRunFailedImport}
        >
          Run failed import check
        </button>
        <button type="button" onClick={props.onUpdateMappingTemplate}>
          Update import mapping template
        </button>
        <button
          type="button"
          disabled={hasStagedImport}
          onClick={props.onUploadStagedImport}
        >
          Upload staged legacy import
        </button>
        <button
          type="button"
          disabled={!hasUploadedImport}
          onClick={props.onValidateStagedImport}
        >
          Validate staged legacy import
        </button>
        <button
          type="button"
          disabled={!hasReadyImport}
          onClick={props.onCompleteStagedImport}
        >
          Complete staged legacy import
        </button>
        <button
          type="button"
          disabled={!hasCompletedImport}
          onClick={props.onRollbackImport}
        >
          Roll back completed legacy import
        </button>
        <button type="button" onClick={props.onUpdateRetentionPolicy}>
          Update activity retention policy
        </button>
        <button type="button" disabled={isReadOnly} onClick={props.onReadOnly}>
          Enable read-only migration mode
        </button>
        {hasImportBatch ? (
          <p className="muted">A legacy import batch already exists.</p>
        ) : null}
        {hasImportError ? (
          <p className="muted">A failed import row already exists.</p>
        ) : null}
        {hasStagedImport ? (
          <p className="muted">A staged legacy import already exists.</p>
        ) : null}
        {hasUploadedImport ? (
          <p className="muted">A staged import is ready for validation.</p>
        ) : null}
        {hasReadyImport ? (
          <p className="muted">A staged import is ready to complete.</p>
        ) : null}
        {hasCompletedImport ? (
          <p className="muted">A completed import can be rolled back.</p>
        ) : null}
        {isReadOnly ? (
          <p className="muted">Read-only migration mode is already active.</p>
        ) : null}
        <p className="muted" data-testid="imports-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Migration state">
        <h2>Migration state</h2>
        <div data-testid="migration-state">
          <strong>{state?.portfolioStatus ?? "unknown"}</strong>
          <small>Portfolio migration mode</small>
        </div>
      </section>
      <section className="panel" aria-label="Import templates">
        <h2>Mapping templates</h2>
        {!state || state.templates.length === 0 ? (
          <p className="muted">No mapping templates found.</p>
        ) : (
          <ol data-testid="import-template-list">
            {state.templates.map((template) => (
              <li key={template.id}>
                <span>
                  {template.name} · {template.status}
                </span>
                <small>{template.importType}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Import batches">
        <h2>Import batches</h2>
        {!state || state.batches.length === 0 ? (
          <p className="muted">No import batches yet.</p>
        ) : (
          <ol data-testid="import-batch-list">
            {state.batches.map((batch) => (
              <li key={batch.id}>
                <span>
                  {batch.importType} · {batch.status}
                </span>
                <small>{batch.sourceSystem}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Import rows">
        <h2>Import rows</h2>
        {!state || state.rows.length === 0 ? (
          <p className="muted">No import rows yet.</p>
        ) : (
          <ol data-testid="import-row-list">
            {state.rows.map((row) => (
              <li key={row.id}>
                <span>
                  {row.sourceIdentifier} · {row.importStatus}
                </span>
                <small>
                  {row.validationStatus} · {row.targetResourceType ?? "none"}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Import row errors">
        <h2>Import row errors</h2>
        {!state || state.errorRows.length === 0 ? (
          <p className="muted">No import row errors recorded.</p>
        ) : (
          <ol data-testid="import-row-error-list">
            {state.errorRows.map((row) => (
              <li key={row.id}>
                <span>
                  {row.sourceIdentifier} · {row.importStatus}
                </span>
                <strong>{row.validationStatus}</strong>
                <small>
                  row {row.rowNumber ?? "unknown"} ·{" "}
                  {row.errorMessage ?? "Import row failed validation."}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Retention policies">
        <h2>Retention policies</h2>
        {!state || state.retentionPolicies.length === 0 ? (
          <p className="muted">No retention policies found.</p>
        ) : (
          <ol data-testid="retention-policy-list">
            {state.retentionPolicies.map((policy) => (
              <li key={policy.id}>
                <span>
                  {policy.resourceType} · {policy.status}
                </span>
                <small>
                  retain {policy.retentionPeriodMonths} months · archive{" "}
                  {policy.archiveAfterMonths ?? "none"} · delete{" "}
                  {policy.deleteAfterMonths ?? "none"} · {policy.legalBasis}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function MigrationPage(props: {
  status: string;
  state: ImportAdminStateView | null;
  onReadOnly: () => void;
}) {
  const isReadOnly = props.state?.portfolioStatus === "read_only";
  const batches = props.state?.batches ?? [];
  const rows = props.state?.rows ?? [];

  return (
    <section className="grid">
      <section className="panel form" aria-label="Migration actions">
        <h2>Migration</h2>
        <button type="button" disabled={isReadOnly} onClick={props.onReadOnly}>
          Enable read-only migration mode
        </button>
        {isReadOnly ? (
          <p className="muted">Read-only migration mode is already active.</p>
        ) : null}
        <p className="muted" data-testid="migration-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Migration mode">
        <h2>Migration mode</h2>
        <div data-testid="dedicated-migration-state">
          <strong>{props.state?.portfolioStatus ?? "unknown"}</strong>
          <small>Portfolio migration mode</small>
        </div>
      </section>
      <section className="panel" aria-label="Migration batches">
        <h2>Migration batches</h2>
        {batches.length === 0 ? (
          <p className="muted">No migration batches recorded.</p>
        ) : (
          <ol data-testid="migration-batch-list">
            {batches.map((batch) => (
              <li key={batch.id}>
                <span>
                  {batch.importType} · {batch.status}
                </span>
                <small>{batch.sourceSystem}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Migration rows">
        <h2>Migration rows</h2>
        {rows.length === 0 ? (
          <p className="muted">No migration rows recorded.</p>
        ) : (
          <ol data-testid="migration-row-list">
            {rows.map((row) => (
              <li key={row.id}>
                <span>
                  {row.sourceIdentifier} · {row.importStatus}
                </span>
                <small>
                  {row.validationStatus} · {row.targetResourceType ?? "none"}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function RetentionPage(props: {
  status: string;
  state: ImportAdminStateView | null;
  onUpdateRetentionPolicy: () => void;
}) {
  const policies = props.state?.retentionPolicies ?? [];

  return (
    <section className="grid">
      <section className="panel form" aria-label="Retention actions">
        <h2>Retention</h2>
        <button type="button" onClick={props.onUpdateRetentionPolicy}>
          Update retention policy
        </button>
        <p className="muted" data-testid="retention-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Retention migration state">
        <h2>Migration state</h2>
        <div data-testid="retention-migration-state">
          <strong>{props.state?.portfolioStatus ?? "unknown"}</strong>
          <small>Portfolio migration mode</small>
        </div>
      </section>
      <section className="panel" aria-label="Data retention policies">
        <h2>Data retention policies</h2>
        {policies.length === 0 ? (
          <p className="muted">No retention policies found.</p>
        ) : (
          <ol data-testid="dedicated-retention-policy-list">
            {policies.map((policy) => (
              <li key={policy.id}>
                <span>
                  {policy.resourceType} · {policy.status}
                </span>
                <small>
                  retain {policy.retentionPeriodMonths} months · archive{" "}
                  {policy.archiveAfterMonths ?? "none"} · delete{" "}
                  {policy.deleteAfterMonths ?? "none"} · {policy.legalBasis}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ArchiveJobsPage(props: {
  status: string;
  jobs: ArchiveJobView[];
  onCreate: () => void;
  onComplete: () => void;
  onFail: () => void;
  onRetry: () => void;
}) {
  const hasOpenArchiveJob = props.jobs.some(
    (job) => job.status === "queued" || job.status === "running",
  );
  const hasFailedArchiveJob = props.jobs.some((job) => job.status === "failed");
  return (
    <section className="grid">
      <section className="panel form" aria-label="Archive job actions">
        <h2>Archive jobs</h2>
        <button
          type="button"
          disabled={hasOpenArchiveJob}
          onClick={props.onCreate}
        >
          Queue portfolio archive job
        </button>
        <button
          type="button"
          disabled={!hasOpenArchiveJob}
          onClick={props.onComplete}
        >
          Complete archive job
        </button>
        <button
          type="button"
          disabled={!hasOpenArchiveJob}
          onClick={props.onFail}
        >
          Fail archive job
        </button>
        <button
          type="button"
          disabled={!hasFailedArchiveJob}
          onClick={props.onRetry}
        >
          Retry failed archive job
        </button>
        {hasOpenArchiveJob ? (
          <p className="muted">A portfolio archive job is already queued.</p>
        ) : null}
        {hasOpenArchiveJob ? null : (
          <p className="muted">No queued archive job is ready to complete.</p>
        )}
        <p className="muted" data-testid="archive-jobs-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Queued archive jobs">
        <h2>Queued archive jobs</h2>
        {props.jobs.length === 0 ? (
          <p className="muted">No archive jobs queued.</p>
        ) : (
          <ol data-testid="archive-job-list">
            {props.jobs.map((job) => (
              <li key={job.id}>
                <span>
                  {job.resourceType} · {job.status}
                </span>
                <small>
                  {job.resourceId} · policy {job.policyId ?? "none"}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ExamAdminPage(props: {
  status: string;
  state: ExamAdminStateView | null;
  onImportExamResult: () => void;
}) {
  const state = props.state;
  const hasExamResult = Boolean(state && state.examResults.length > 0);

  return (
    <section className="grid">
      <section className="panel form" aria-label="Exam result actions">
        <h2>Exam results</h2>
        <button
          type="button"
          disabled={hasExamResult}
          onClick={props.onImportExamResult}
        >
          Import AKT result
        </button>
        {hasExamResult ? (
          <p className="muted">An exam result has already been imported.</p>
        ) : null}
        <p className="muted" data-testid="exams-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Exam types">
        <h2>Exam types</h2>
        {!state || state.examTypes.length === 0 ? (
          <p className="muted">No exam types found.</p>
        ) : (
          <ol data-testid="exam-type-list">
            {state.examTypes.map((examType) => (
              <li key={examType.id}>
                <span>
                  {examType.code} · {examType.status}
                </span>
                <small>{examType.name}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Exam diets">
        <h2>Exam diets</h2>
        {!state || state.examDiets.length === 0 ? (
          <p className="muted">No exam diets found.</p>
        ) : (
          <ol data-testid="exam-diet-list">
            {state.examDiets.map((diet) => (
              <li key={diet.id}>
                <span>
                  {diet.dietLabel} · {diet.status}
                </span>
                <small>{diet.examDate ?? "No date"}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Imported exam results">
        <h2>Imported results</h2>
        {!state || state.examResults.length === 0 ? (
          <p className="muted">No exam results imported.</p>
        ) : (
          <ol data-testid="admin-exam-result-list">
            {state.examResults.map((result) => (
              <li key={result.id}>
                <span>
                  {result.examName} · {result.resultStatus}
                </span>
                <small>
                  {result.score ?? "No score"} · {result.sourceReference}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function MandatoryEvidenceAdminPage(props: {
  status: string;
  state: MandatoryEvidenceAdminStateView | null;
  onCreate: () => void;
}) {
  const state = props.state;
  const hasCertificate = Boolean(
    state && state.certificationRecords.length > 0,
  );

  return (
    <section className="grid">
      <section className="panel form" aria-label="Mandatory evidence actions">
        <h2>Mandatory evidence</h2>
        <button
          type="button"
          disabled={hasCertificate}
          onClick={props.onCreate}
        >
          Add BLS certificate
        </button>
        {hasCertificate ? (
          <p className="muted">
            A mandatory evidence certificate already exists.
          </p>
        ) : null}
        <p className="muted" data-testid="mandatory-evidence-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Mandatory evidence definitions">
        <h2>Definitions</h2>
        {!state || state.mandatoryEvidenceItems.length === 0 ? (
          <p className="muted">No mandatory evidence definitions found.</p>
        ) : (
          <ol data-testid="mandatory-definition-list">
            {state.mandatoryEvidenceItems.map((item) => (
              <li key={item.id}>
                <span>
                  {item.name} · {item.status}
                </span>
                <small>
                  {item.renewalIntervalMonths ?? "No"} month renewal
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Certificate records">
        <h2>Certificates</h2>
        {!state || state.certificationRecords.length === 0 ? (
          <p className="muted">No certificate records found.</p>
        ) : (
          <ol data-testid="admin-certificate-list">
            {state.certificationRecords.map((certificate) => (
              <li key={certificate.id}>
                <span>
                  {certificate.certificateName} ·{" "}
                  {certificate.verificationStatus}
                </span>
                <small>
                  {certificate.provider ?? "No provider"} ·{" "}
                  {certificate.expiresOn ?? "No expiry"}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function ImportedCaseReviewPage(props: {
  status: string;
  importedCases: ImportedCaseView[];
  onReview: (activityId: string) => void;
}) {
  return (
    <section className="grid">
      <section className="panel form" aria-label="Trainee imported case review">
        <h2>Imported case review</h2>
        <p className="muted" data-testid="imported-case-review-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Imported case review list">
        <h2>Imported hospital cases</h2>
        {props.importedCases.length === 0 ? (
          <p className="muted">No imported cases are waiting for review.</p>
        ) : (
          <ol data-testid="trainee-imported-case-review-list">
            {props.importedCases.map((item) => {
              const reviewed =
                item.activity.body?.traineeReviewStatus === "reviewed";
              const revoked =
                item.activity.body?.dataSharingAgreementStatus === "disabled";
              return (
                <li key={item.activity.id}>
                  <span>
                    {item.activity.title} · {item.activity.submissionStatus}
                  </span>
                  <small>
                    {item.activity.summary ?? "No summary"} ·{" "}
                    {item.provenance.sourceSystem} · hash{" "}
                    {item.provenance.sourceReferenceHash.slice(0, 12)}
                  </small>
                  <small>
                    Data sharing{" "}
                    {item.activity.body?.dataSharingAgreementStatus ?? "active"}{" "}
                    · Trainee review {reviewed ? "reviewed" : "pending"}
                    {reviewed
                      ? ` · ${item.activity.body?.traineeReviewedAt?.slice(0, 10) ?? ""}`
                      : ""}
                  </small>
                  {revoked ? (
                    <small>Revoked imports cannot be trainee-reviewed.</small>
                  ) : null}
                  <button
                    type="button"
                    disabled={reviewed || revoked}
                    onClick={() => props.onReview(item.activity.id)}
                  >
                    Review imported case
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </section>
  );
}

function HospitalTransferPage(props: {
  status: string;
  dataSharingAgreements: DataSharingAgreementView[];
  importedCases: ImportedCaseView[];
  mcpInvocations: McpInvocationView[];
  syncRuns: IntegrationSyncRunView[];
  onImportCase: () => void;
  onRequestMcpApproval: () => void;
  onRunSync: () => void;
}) {
  const hasImportedCase = props.importedCases.length > 0;
  const hasMcpApproval = props.mcpInvocations.length > 0;
  const hasSyncRun = props.syncRuns.length > 0;
  const requiredImportCategories = [
    "deidentified_case_summary",
    "case_date_bucket",
    "learning_points",
  ];
  const hasActiveDataSharingAgreement = props.dataSharingAgreements.some(
    (agreement) =>
      agreement.status === "active" &&
      requiredImportCategories.every((category) =>
        agreement.allowedDataCategories.includes(category),
      ),
  );
  return (
    <section className="grid">
      <section className="panel form" aria-label="Hospital transfer actions">
        <h2>Hospital transfers</h2>
        <button type="button" disabled={hasSyncRun} onClick={props.onRunSync}>
          Run hospital sync
        </button>
        <button
          type="button"
          disabled={hasImportedCase || !hasActiveDataSharingAgreement}
          onClick={props.onImportCase}
        >
          Import de-identified case
        </button>
        <button
          type="button"
          disabled={hasMcpApproval}
          onClick={props.onRequestMcpApproval}
        >
          Request MCP approval
        </button>
        {hasImportedCase ? (
          <p className="muted">
            A de-identified hospital case has already been imported.
          </p>
        ) : null}
        {!hasActiveDataSharingAgreement ? (
          <p className="muted">
            An active data sharing agreement is required before import.
          </p>
        ) : null}
        {hasMcpApproval ? (
          <p className="muted">An MCP approval request already exists.</p>
        ) : null}
        {hasSyncRun ? (
          <p className="muted">A hospital integration sync has already run.</p>
        ) : null}
        <p className="muted" data-testid="hospital-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Integration sync runs">
        <h2>Integration sync runs</h2>
        {props.syncRuns.length === 0 ? (
          <p className="muted">No integration sync runs yet.</p>
        ) : (
          <ol data-testid="integration-sync-run-list">
            {props.syncRuns.map((run) => (
              <li key={run.id}>
                <span>
                  {run.syncType} · {run.status}
                </span>
                <small>
                  Processed {run.recordsProcessed} · Failed {run.recordsFailed}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Imported cases">
        <h2>Imported cases</h2>
        {props.importedCases.length === 0 ? (
          <p className="muted">No imported cases yet.</p>
        ) : (
          <ol data-testid="imported-case-list">
            {props.importedCases.map((item) => (
              <li key={item.activity.id}>
                <span>
                  {item.activity.title} · {item.activity.submissionStatus}
                </span>
                <small>
                  {item.provenance.sourceSystem} ·{" "}
                  {item.provenance.sourceReferenceHash.slice(0, 12)}
                  {item.activity.body?.dataSharingAgreementStatus === "disabled"
                    ? ` · Revoked ${item.activity.body.revokedAt?.slice(0, 10) ?? ""}`
                    : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="MCP approvals">
        <h2>MCP approvals</h2>
        {props.mcpInvocations.length === 0 ? (
          <p className="muted">No MCP approvals yet.</p>
        ) : (
          <ol data-testid="mcp-approval-list">
            {props.mcpInvocations.map((invocation) => (
              <li key={invocation.id}>
                <span>
                  {invocation.toolId} · {invocation.status}
                </span>
                <small>
                  {invocation.humanApprovalRequired
                    ? "Human approval required"
                    : "No approval required"}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function HospitalIntegrationPage(props: {
  status: string;
  integrationConnections: IntegrationConnectionView[];
  dataSharingAgreements: DataSharingAgreementView[];
  externalIdentityLinks: ExternalIdentityLinkView[];
  serviceAccounts: IntegrationServiceAccountView[];
  smartLaunchSessions: SmartLaunchSessionView[];
  sourceResourceReferences: SourceResourceReferenceView[];
  lmsAttendanceImports: LmsAttendanceImportView[];
  hrPlacementImports: HrPlacementImportView[];
  dashboardRows: { label: string; value: number }[];
  onCreateServiceAccount: () => void;
  onRotateServiceAccount: () => void;
  onCreateExternalIdentityLink: () => void;
  onVerifyExternalIdentityLink: () => void;
  onCreateIdentityProviderConnection: () => void;
  onLinkIdentityProvider: () => void;
  onSyncIdentityProvider: () => void;
  onCreateSmartConnection: () => void;
  onStartSmartLaunch: () => void;
  onCompleteSmartLaunch: () => void;
  onCaptureSmartSourceResource: () => void;
  onCreateDataSharingAgreement: () => void;
  onCreateLmsDataSharingAgreement: () => void;
  onImportLmsAttendance: () => void;
  onCreateHrDataSharingAgreement: () => void;
  onImportHrPlacement: () => void;
  onDisableDataSharingAgreement: () => void;
  onExpireDataSharingAgreement: () => void;
  onRenewDataSharingAgreement: () => void;
}) {
  const hasServiceAccount = props.serviceAccounts.length > 0;
  const identityProviderConnectionIds = props.integrationConnections
    .filter((connection) => connection.connectionType === "identity_provider")
    .map((connection) => connection.id);
  const hasIdentityProviderConnection =
    identityProviderConnectionIds.length > 0;
  const hasActiveIdentityProviderConnection = props.integrationConnections.some(
    (connection) =>
      connection.connectionType === "identity_provider" &&
      connection.status === "active",
  );
  const hasIdentityProviderLink = props.externalIdentityLinks.some(
    (link) =>
      identityProviderConnectionIds.includes(link.integrationConnectionId) &&
      link.status === "verified",
  );
  const hasIdentityProviderSyncRun = props.dashboardRows.some(
    (row) => row.label === "Identity provider syncs" && row.value > 0,
  );
  const smartConnectionIds = props.integrationConnections
    .filter((connection) => connection.protocol === "smart_on_fhir")
    .map((connection) => connection.id);
  const hasSmartConnection = smartConnectionIds.length > 0;
  const hasActiveSmartConnection = props.integrationConnections.some(
    (connection) =>
      connection.protocol === "smart_on_fhir" && connection.status === "active",
  );
  const hasStartedSmartLaunch = props.smartLaunchSessions.some((session) =>
    smartConnectionIds.includes(session.integrationConnectionId),
  );
  const hasAuthorizedSmartLaunch = props.smartLaunchSessions.some(
    (session) =>
      smartConnectionIds.includes(session.integrationConnectionId) &&
      session.status === "authorized",
  );
  const hasFhirSourceReference = props.sourceResourceReferences.some(
    (reference) => reference.resourceType.startsWith("FHIR_"),
  );
  const hasEhrDataSharingAgreement = props.dataSharingAgreements.some(
    (agreement) => agreement.agreementType === "ehr_to_portfolio",
  );
  const hasLmsDataSharingAgreement = props.dataSharingAgreements.some(
    (agreement) => agreement.agreementType === "lms_to_portfolio",
  );
  const hasHrDataSharingAgreement = props.dataSharingAgreements.some(
    (agreement) => agreement.agreementType === "hr_to_portfolio",
  );
  const hasActiveEhrDataSharingAgreement = props.dataSharingAgreements.some(
    (agreement) =>
      agreement.agreementType === "ehr_to_portfolio" &&
      agreement.status === "active",
  );
  const hasInactiveEhrDataSharingAgreement = props.dataSharingAgreements.some(
    (agreement) =>
      agreement.agreementType === "ehr_to_portfolio" &&
      agreement.status !== "active",
  );
  const hasActiveLmsDataSharingAgreement = props.dataSharingAgreements.some(
    (agreement) =>
      agreement.agreementType === "lms_to_portfolio" &&
      agreement.status === "active",
  );
  const hasActiveHrDataSharingAgreement = props.dataSharingAgreements.some(
    (agreement) =>
      agreement.agreementType === "hr_to_portfolio" &&
      agreement.status === "active",
  );
  const hasLmsAttendanceImport = props.lmsAttendanceImports.length > 0;
  const hasHrPlacementImport = props.hrPlacementImports.length > 0;
  const hasRotatedAccount = props.serviceAccounts.some((account) =>
    Boolean(account.lastRotatedAt),
  );
  const hasIdentityLink = props.externalIdentityLinks.length > 0;
  const hasPendingIdentityLink = props.externalIdentityLinks.some(
    (link) => link.status === "pending",
  );

  return (
    <section className="grid">
      <GovernanceDashboard
        title="Hospital integration"
        rows={props.dashboardRows}
        testId="hospital-integration-dashboard"
      />
      <section className="panel form" aria-label="Integration service accounts">
        <h2>Service accounts</h2>
        <button
          type="button"
          disabled={hasServiceAccount}
          onClick={props.onCreateServiceAccount}
        >
          Create service account
        </button>
        <button
          type="button"
          disabled={!hasServiceAccount || hasRotatedAccount}
          onClick={props.onRotateServiceAccount}
        >
          Rotate service account
        </button>
        {hasServiceAccount ? (
          <p className="muted">A hospital service account already exists.</p>
        ) : null}
        {hasRotatedAccount ? (
          <p className="muted">
            The hospital service account has been rotated.
          </p>
        ) : null}
        <p className="muted" data-testid="hospital-integration-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel form" aria-label="Identity provider">
        <h2>Identity provider</h2>
        <button
          type="button"
          disabled={hasIdentityProviderConnection}
          onClick={props.onCreateIdentityProviderConnection}
        >
          Create identity provider connection
        </button>
        <button
          type="button"
          disabled={
            !hasActiveIdentityProviderConnection || hasIdentityProviderLink
          }
          onClick={props.onLinkIdentityProvider}
        >
          Link identity provider account
        </button>
        <button
          type="button"
          disabled={
            !hasActiveIdentityProviderConnection ||
            !hasIdentityProviderLink ||
            hasIdentityProviderSyncRun
          }
          onClick={props.onSyncIdentityProvider}
        >
          Sync identity provider users
        </button>
        {hasIdentityProviderConnection ? (
          <p className="muted">An identity provider connection is active.</p>
        ) : null}
        {hasIdentityProviderLink ? (
          <p className="muted">
            The trainee identity provider account is linked.
          </p>
        ) : null}
        {hasIdentityProviderSyncRun ? (
          <p className="muted">Identity provider users have already synced.</p>
        ) : null}
      </section>
      <section className="panel form" aria-label="FHIR SMART launch">
        <h2>FHIR/SMART launch</h2>
        <button
          type="button"
          disabled={hasSmartConnection}
          onClick={props.onCreateSmartConnection}
        >
          Create SMART connection
        </button>
        <button
          type="button"
          disabled={!hasActiveSmartConnection || hasStartedSmartLaunch}
          onClick={props.onStartSmartLaunch}
        >
          Start SMART launch
        </button>
        <button
          type="button"
          disabled={
            !hasStartedSmartLaunch ||
            hasAuthorizedSmartLaunch ||
            !hasActiveSmartConnection
          }
          onClick={props.onCompleteSmartLaunch}
        >
          Complete SMART callback
        </button>
        <button
          type="button"
          disabled={!hasAuthorizedSmartLaunch || hasFhirSourceReference}
          onClick={props.onCaptureSmartSourceResource}
        >
          Capture FHIR reference
        </button>
        {!hasActiveSmartConnection ? (
          <p className="muted">
            A SMART-on-FHIR EHR connection is required before launch.
          </p>
        ) : null}
        {hasAuthorizedSmartLaunch ? (
          <p className="muted">
            SMART launch is authorized for FHIR DocumentReference review.
          </p>
        ) : null}
        {hasFhirSourceReference ? (
          <p className="muted">
            A hashed FHIR source reference has been captured.
          </p>
        ) : null}
      </section>
      <section className="panel" aria-label="Integration connection list">
        <h2>Integration connection list</h2>
        {props.integrationConnections.length === 0 ? (
          <p className="muted">No integration connections yet.</p>
        ) : (
          <ol data-testid="integration-connection-list">
            {props.integrationConnections.map((connection) => (
              <li key={connection.id}>
                <span>
                  {connection.vendorName} · {connection.connectionType} ·{" "}
                  {connection.status}
                </span>
                <small>
                  {connection.protocol}
                  {connection.baseUrl ? ` · ${connection.baseUrl}` : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="SMART launch session list">
        <h2>SMART launch sessions</h2>
        {props.smartLaunchSessions.length === 0 ? (
          <p className="muted">No SMART launch sessions yet.</p>
        ) : (
          <ol data-testid="smart-launch-session-list">
            {props.smartLaunchSessions.map((session) => {
              const connection = props.integrationConnections.find(
                (item) => item.id === session.integrationConnectionId,
              );
              return (
                <li key={session.id}>
                  <span>
                    {connection?.vendorName ?? "SMART EHR"} · {session.status}
                  </span>
                  <small>
                    {session.launchContext} · {session.scope.join(", ")}
                  </small>
                </li>
              );
            })}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="FHIR source reference list">
        <h2>FHIR source references</h2>
        {props.sourceResourceReferences.length === 0 ? (
          <p className="muted">No FHIR source references yet.</p>
        ) : (
          <ol data-testid="source-resource-reference-list">
            {props.sourceResourceReferences.map((reference) => (
              <li key={reference.id}>
                <span>
                  {reference.resourceType} ·{" "}
                  {reference.externalResourceIdHash.slice(0, 12)}
                </span>
                <small>
                  {reference.resourceVersion ?? "unversioned"} ·{" "}
                  {typeof reference.metadata?.provenanceResource === "string"
                    ? reference.metadata.provenanceResource
                    : "FHIR provenance"}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel form" aria-label="Data sharing agreements">
        <h2>Data sharing agreements</h2>
        <button
          type="button"
          disabled={hasEhrDataSharingAgreement}
          onClick={props.onCreateDataSharingAgreement}
        >
          Create data sharing agreement
        </button>
        <button
          type="button"
          disabled={hasLmsDataSharingAgreement}
          onClick={props.onCreateLmsDataSharingAgreement}
        >
          Create LMS sharing agreement
        </button>
        <button
          type="button"
          disabled={hasHrDataSharingAgreement}
          onClick={props.onCreateHrDataSharingAgreement}
        >
          Create HR sharing agreement
        </button>
        <button
          type="button"
          disabled={!hasActiveEhrDataSharingAgreement}
          onClick={props.onDisableDataSharingAgreement}
        >
          Disable data sharing agreement
        </button>
        <button
          type="button"
          disabled={!hasActiveEhrDataSharingAgreement}
          onClick={props.onExpireDataSharingAgreement}
        >
          Expire data sharing agreement
        </button>
        <button
          type="button"
          disabled={
            !hasInactiveEhrDataSharingAgreement ||
            hasActiveEhrDataSharingAgreement
          }
          onClick={props.onRenewDataSharingAgreement}
        >
          Renew data sharing agreement
        </button>
        {hasEhrDataSharingAgreement ? (
          <p className="muted">
            {hasActiveEhrDataSharingAgreement
              ? "A hospital data sharing agreement is active."
              : "The hospital data sharing agreement is not active."}
          </p>
        ) : null}
        {hasInactiveEhrDataSharingAgreement &&
        !hasActiveEhrDataSharingAgreement ? (
          <p className="muted">
            A hospital data sharing agreement is ready for lifecycle renewal.
          </p>
        ) : null}
        {hasLmsDataSharingAgreement ? (
          <p className="muted">An LMS data sharing agreement is active.</p>
        ) : null}
        {hasHrDataSharingAgreement ? (
          <p className="muted">An HR data sharing agreement is active.</p>
        ) : null}
      </section>
      <section className="panel form" aria-label="LMS attendance import">
        <h2>LMS attendance</h2>
        <button
          type="button"
          disabled={!hasActiveLmsDataSharingAgreement || hasLmsAttendanceImport}
          onClick={props.onImportLmsAttendance}
        >
          Import LMS attendance
        </button>
        {!hasActiveLmsDataSharingAgreement ? (
          <p className="muted">
            An active LMS data sharing agreement is required before attendance
            import.
          </p>
        ) : null}
        {hasLmsAttendanceImport ? (
          <p className="muted">LMS attendance has already been imported.</p>
        ) : null}
      </section>
      <section className="panel form" aria-label="HR placement import">
        <h2>HR placements</h2>
        <button
          type="button"
          disabled={!hasActiveHrDataSharingAgreement || hasHrPlacementImport}
          onClick={props.onImportHrPlacement}
        >
          Import HR placement
        </button>
        {!hasActiveHrDataSharingAgreement ? (
          <p className="muted">
            An active HR data sharing agreement is required before placement
            import.
          </p>
        ) : null}
        {hasHrPlacementImport ? (
          <p className="muted">HR placement has already been imported.</p>
        ) : null}
      </section>
      <section className="panel" aria-label="Data sharing agreement list">
        <h2>Data sharing agreement list</h2>
        {props.dataSharingAgreements.length === 0 ? (
          <p className="muted">No data sharing agreements yet.</p>
        ) : (
          <ol data-testid="data-sharing-agreement-list">
            {props.dataSharingAgreements.map((agreement) => (
              <li key={agreement.id}>
                <span>
                  {agreement.agreementType} · {agreement.status}
                </span>
                <small>
                  Allows {agreement.allowedDataCategories.join(", ")} ·
                  Prohibits{" "}
                  {agreement.prohibitedDataCategories.join(", ") || "none"} ·
                  from {agreement.effectiveFrom}
                  {agreement.effectiveTo ? ` to ${agreement.effectiveTo}` : ""}
                </small>
                <small>
                  {typeof agreement.metadata?.renewedFromAgreementId ===
                  "string"
                    ? `Renewed from ${agreement.metadata.renewedFromAgreementId.slice(0, 8)} · `
                    : ""}
                  {typeof agreement.metadata?.reviewedByUserId === "string"
                    ? `Reviewed by ${agreement.metadata.reviewedByUserId}`
                    : "Lifecycle review pending"}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="LMS attendance import list">
        <h2>LMS attendance imports</h2>
        {props.lmsAttendanceImports.length === 0 ? (
          <p className="muted">No LMS attendance imports yet.</p>
        ) : (
          <ol data-testid="lms-attendance-import-list">
            {props.lmsAttendanceImports.map((item) => (
              <li key={item.activity.id}>
                <span>
                  {item.session.title} · {item.attendance.attendanceStatus}
                </span>
                <small>
                  {item.session.sourceSystem} ·{" "}
                  {item.session.scheduledStartAt.slice(0, 10)} ·{" "}
                  {item.provenance.sourceReferenceHash.slice(0, 12)}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="HR placement import list">
        <h2>HR placement imports</h2>
        {props.hrPlacementImports.length === 0 ? (
          <p className="muted">No HR placement imports yet.</p>
        ) : (
          <ol data-testid="hr-placement-import-list">
            {props.hrPlacementImports.map((item) => (
              <li key={item.placement.id}>
                <span>
                  {item.placement.placementTitle} · {item.placement.status}
                </span>
                <small>
                  {item.provenance.sourceSystem} · {item.placement.startsOn}
                  {item.placement.endsOn ? ` to ${item.placement.endsOn}` : ""}
                  {" · "}
                  {item.placement.ltftPercent}% LTFT
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Service account list">
        <h2>Service account list</h2>
        {props.serviceAccounts.length === 0 ? (
          <p className="muted">No service accounts yet.</p>
        ) : (
          <ol data-testid="integration-service-account-list">
            {props.serviceAccounts.map((account) => (
              <li key={account.id}>
                <span>
                  {account.name} · {account.status}
                </span>
                <small>
                  {account.tokenStatus} · {account.scopes.join(", ")}
                  {account.lastRotatedAt
                    ? ` · Last rotated ${account.lastRotatedAt.slice(0, 10)}`
                    : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel form" aria-label="External identity links">
        <h2>External identity links</h2>
        <button
          type="button"
          disabled={hasIdentityLink}
          onClick={props.onCreateExternalIdentityLink}
        >
          Link external identity
        </button>
        <button
          type="button"
          disabled={!hasPendingIdentityLink}
          onClick={props.onVerifyExternalIdentityLink}
        >
          Verify external identity
        </button>
        {hasIdentityLink ? (
          <p className="muted">
            An external hospital identity is already linked.
          </p>
        ) : null}
        {!hasPendingIdentityLink && hasIdentityLink ? (
          <p className="muted">The external hospital identity is verified.</p>
        ) : null}
      </section>
      <section className="panel" aria-label="External identity link list">
        <h2>External identity link list</h2>
        {props.externalIdentityLinks.length === 0 ? (
          <p className="muted">No external identity links yet.</p>
        ) : (
          <ol data-testid="external-identity-link-list">
            {props.externalIdentityLinks.map((link) => (
              <li key={link.id}>
                <span>
                  {link.userId} · {link.status}
                </span>
                <small>
                  {link.externalIdentifierType ?? "external_user_id"} ·{" "}
                  {link.externalIdentifierValue ?? link.externalUserId}
                  {link.verifiedAt
                    ? ` · Verified ${link.verifiedAt.slice(0, 10)}`
                    : ""}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function McpManagementPage(props: {
  status: string;
  clients: McpClientView[];
  tools: McpToolDefinitionView[];
  permissions: McpToolPermissionView[];
  onCreateClient: () => void;
  onCreateTool: () => void;
  onGrantPermission: () => void;
  onDisableClient: (clientId: string) => void;
  onDisableTool: (toolId: string) => void;
}) {
  const hasClient = props.clients.length > 0;
  const hasActiveClient = props.clients.some(
    (client) => client.status === "active",
  );
  const hasTool = props.tools.length > 0;
  const hasActiveTool = props.tools.some((tool) => tool.status === "active");
  const hasPermission = props.permissions.length > 0;

  return (
    <section className="grid">
      <GovernanceDashboard
        title="MCP management"
        testId="mcp-management-dashboard"
        rows={[
          { label: "MCP clients", value: props.clients.length },
          { label: "Active clients", value: hasActiveClient ? 1 : 0 },
          { label: "MCP tools", value: props.tools.length },
          {
            label: "Human approval tools",
            value: props.tools.filter((tool) => tool.requiresHumanApproval)
              .length,
          },
          { label: "Tool permissions", value: props.permissions.length },
        ]}
      />
      <section className="panel form" aria-label="MCP management actions">
        <h2>MCP controls</h2>
        <button
          type="button"
          disabled={hasClient}
          onClick={props.onCreateClient}
        >
          Create MCP client
        </button>
        <button type="button" disabled={hasTool} onClick={props.onCreateTool}>
          Create MCP tool
        </button>
        <button
          type="button"
          disabled={!hasActiveClient || !hasActiveTool || hasPermission}
          onClick={props.onGrantPermission}
        >
          Grant MCP tool permission
        </button>
        {hasPermission ? (
          <p className="muted">
            The MCP client already has a scoped tool grant.
          </p>
        ) : null}
        <p className="muted" data-testid="mcp-management-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="MCP clients">
        <h2>MCP clients</h2>
        {props.clients.length === 0 ? (
          <p className="muted">No MCP clients yet.</p>
        ) : (
          <ol data-testid="mcp-client-list">
            {props.clients.map((client) => (
              <li key={client.id}>
                <span>
                  {client.name} · {client.clientType} · {client.status}
                </span>
                <small>
                  Owner {client.ownerUserId ?? "unassigned"} · scopes{" "}
                  {client.allowedScopes.join(", ")}
                </small>
                <button
                  type="button"
                  disabled={client.status !== "active"}
                  onClick={() => props.onDisableClient(client.id)}
                >
                  Disable MCP client
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="MCP tools">
        <h2>MCP tools</h2>
        {props.tools.length === 0 ? (
          <p className="muted">No MCP tools yet.</p>
        ) : (
          <ol data-testid="mcp-tool-list">
            {props.tools.map((tool) => (
              <li key={tool.id}>
                <span>
                  {tool.toolName} · {tool.riskLevel} · {tool.status}
                </span>
                <small>
                  {tool.requiresHumanApproval
                    ? "Human approval required"
                    : "No human approval required"}
                  {tool.description ? ` · ${tool.description}` : ""}
                </small>
                <button
                  type="button"
                  disabled={tool.status !== "active"}
                  onClick={() => props.onDisableTool(tool.id)}
                >
                  Disable MCP tool
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="MCP tool permissions">
        <h2>MCP tool permissions</h2>
        {props.permissions.length === 0 ? (
          <p className="muted">No MCP tool permissions yet.</p>
        ) : (
          <ol data-testid="mcp-tool-permission-list">
            {props.permissions.map((permission) => {
              const client = props.clients.find(
                (item) => item.id === permission.mcpClientId,
              );
              const tool = props.tools.find(
                (item) => item.id === permission.mcpToolDefinitionId,
              );
              return (
                <li key={permission.id}>
                  <span>
                    {client?.name ?? "MCP client"} ·{" "}
                    {tool?.toolName ?? "MCP tool"}
                  </span>
                  <small>
                    {permission.permissionKey} · {permission.scopeType} ·{" "}
                    {permission.status}
                  </small>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </section>
  );
}

function OrganisationGovernancePage(props: {
  status: string;
  governance: OrganisationGovernanceView | null;
  onAddAuditorMembership: () => void;
  onEndMembership: (membershipId: string) => void;
  onCreateSimulationTrainingSite: () => void;
  onCreateLiaisonDepartment: () => void;
  onCreateCommunityPlacementCapacity: () => void;
}) {
  const governance = props.governance;
  const auditorMembership = governance?.organisationMemberships.find(
    (membership) =>
      membership.userId === "auditor_1" &&
      membership.membershipType === "auditor" &&
      membership.status === "active",
  );
  const activeSupervisorMembership = governance?.organisationMemberships.find(
    (membership) =>
      membership.userId === "supervisor_1" &&
      membership.membershipType === "supervisor" &&
      membership.status === "active",
  );
  const simulationTrainingSite = governance?.trainingSites.find(
    (site) => site.name === "Demo Simulation Centre" && site.status === "active",
  );
  const liaisonDepartment = governance?.departments.find(
    (department) => department.code === "LIAISON" && department.status === "active",
  );
  const communityPlacementCapacity = governance?.placements.find(
    (placement) =>
      placement.placementTitle === "Community liaison placement capacity" &&
      placement.status === "active",
  );

  if (!governance) {
    return (
      <section className="grid">
        <section className="panel" aria-label="Organisation governance">
          <h2>Organisation governance</h2>
          <p className="muted" data-testid="organisation-governance-api-status">
            {props.status}
          </p>
        </section>
      </section>
    );
  }

  return (
    <section className="grid">
      <GovernanceDashboard
        title="Organisation governance"
        testId="organisation-governance-dashboard"
        rows={[
          { label: "Organisations", value: governance.summary.organisations },
          {
            label: "Active organisations",
            value: governance.summary.activeOrganisations,
          },
          {
            label: "Organisation edges",
            value: governance.summary.organisationEdges,
          },
          {
            label: "Active organisation edges",
            value: governance.summary.activeOrganisationEdges,
          },
          {
            label: "Organisation memberships",
            value: governance.summary.organisationMemberships,
          },
          {
            label: "Active memberships",
            value: governance.summary.activeOrganisationMemberships,
          },
          {
            label: "Training sites",
            value: governance.summary.trainingSites,
          },
          {
            label: "Active training sites",
            value: governance.summary.activeTrainingSites,
          },
          {
            label: "Departments",
            value: governance.summary.departments,
          },
          {
            label: "Active departments",
            value: governance.summary.activeDepartments,
          },
          {
            label: "Placements",
            value: governance.summary.placements,
          },
          {
            label: "Active placements",
            value: governance.summary.activePlacements,
          },
          {
            label: "Placement opportunities",
            value: governance.summary.placementOpportunities,
          },
          {
            label: "Active opportunities",
            value: governance.summary.activePlacementOpportunities,
          },
          {
            label: "Placement capacity LTFT",
            value: governance.summary.placementCapacityLtft,
          },
          {
            label: "Organisation types",
            value: governance.summary.organisationTypes,
          },
          {
            label: "Membership types",
            value: governance.summary.membershipTypes,
          },
        ]}
      />
      <section className="panel form" aria-label="Organisation governance actions">
        <h2>Organisation controls</h2>
        <button
          type="button"
          disabled={Boolean(auditorMembership)}
          onClick={props.onAddAuditorMembership}
        >
          Add auditor membership
        </button>
        <button
          type="button"
          disabled={!activeSupervisorMembership}
          onClick={() =>
            activeSupervisorMembership
              ? props.onEndMembership(activeSupervisorMembership.id)
              : undefined
          }
        >
          End supervisor membership
        </button>
        <button
          type="button"
          disabled={Boolean(simulationTrainingSite)}
          onClick={props.onCreateSimulationTrainingSite}
        >
          Create simulation site
        </button>
        <button
          type="button"
          disabled={Boolean(liaisonDepartment)}
          onClick={props.onCreateLiaisonDepartment}
        >
          Create liaison department
        </button>
        <button
          type="button"
          disabled={Boolean(communityPlacementCapacity)}
          onClick={props.onCreateCommunityPlacementCapacity}
        >
          Create community placement capacity
        </button>
        {auditorMembership ? (
          <p className="muted">The auditor already has organisation membership.</p>
        ) : null}
        {simulationTrainingSite ? (
          <p className="muted">The simulation centre is already configured.</p>
        ) : null}
        {liaisonDepartment ? (
          <p className="muted">The liaison department is already configured.</p>
        ) : null}
        {communityPlacementCapacity ? (
          <p className="muted">Community placement capacity is already configured.</p>
        ) : null}
        <p className="muted" data-testid="organisation-governance-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Organisation list">
        <h2>Organisations</h2>
        <ol data-testid="organisation-governance-list">
          {governance.organisations.map((organisation) => (
            <li key={organisation.id}>
              <span>
                {organisation.name} · {organisation.organisationType} ·{" "}
                {organisation.status}
              </span>
              <small>
                {organisation.slug} · {organisation.countryCode}
                {organisation.contactEmail ? ` · ${organisation.contactEmail}` : ""}
              </small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Organisation hierarchy">
        <h2>Organisation hierarchy</h2>
        <ol data-testid="organisation-edge-list">
          {governance.organisationEdges.map((edge) => {
            const parent = governance.organisations.find(
              (organisation) => organisation.id === edge.parentOrganisationId,
            );
            const child = governance.organisations.find(
              (organisation) => organisation.id === edge.childOrganisationId,
            );
            return (
              <li key={edge.id}>
                <span>
                  {parent?.name ?? edge.parentOrganisationId} to{" "}
                  {child?.name ?? edge.childOrganisationId}
                </span>
                <small>
                  {edge.relationshipType} · {edge.status}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="panel" aria-label="Organisation memberships">
        <h2>Organisation memberships</h2>
        <ol data-testid="organisation-membership-list">
          {governance.organisationMemberships.map((membership) => {
            const organisation = governance.organisations.find(
              (item) => item.id === membership.organisationId,
            );
            return (
              <li key={membership.id}>
                <span>
                  {membership.userId} · {membership.membershipType} ·{" "}
                  {membership.status}
                </span>
                <small>
                  {organisation?.name ?? membership.organisationId}
                  {membership.jobTitle ? ` · ${membership.jobTitle}` : ""}
                  {membership.sourceReference
                    ? ` · ${membership.sourceReference}`
                    : ""}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="panel" aria-label="Training sites">
        <h2>Training sites</h2>
        <ol data-testid="organisation-training-site-list">
          {governance.trainingSites.map((site) => {
            const organisation = governance.organisations.find(
              (item) => item.id === site.organisationId,
            );
            return (
              <li key={site.id}>
                <span>
                  {site.name} · {site.siteType} · {site.status}
                </span>
                <small>
                  {organisation?.name ?? site.organisationId}
                  {site.contactUserId ? ` · ${site.contactUserId}` : ""}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="panel" aria-label="Departments">
        <h2>Departments</h2>
        <ol data-testid="organisation-department-list">
          {governance.departments.map((department) => {
            const organisation = governance.organisations.find(
              (item) => item.id === department.organisationId,
            );
            const trainingSite = governance.trainingSites.find(
              (item) => item.id === department.trainingSiteId,
            );
            return (
              <li key={department.id}>
                <span>
                  {department.name} · {department.code ?? "uncoded"} ·{" "}
                  {department.status}
                </span>
                <small>
                  {organisation?.name ?? department.organisationId}
                  {trainingSite ? ` · ${trainingSite.name}` : ""}
                  {department.specialty ? ` · ${department.specialty}` : ""}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="panel" aria-label="Placement capacity">
        <h2>Placement capacity</h2>
        <ol data-testid="organisation-placement-list">
          {governance.placements.map((placement) => {
            const organisation = governance.organisations.find(
              (item) => item.id === placement.organisationId,
            );
            const trainingSite = governance.trainingSites.find(
              (item) => item.id === placement.trainingSiteId,
            );
            const department = governance.departments.find(
              (item) => item.id === placement.departmentId,
            );
            return (
              <li key={placement.id}>
                <span>
                  {placement.placementTitle} · {placement.placementType} ·{" "}
                  {placement.status}
                </span>
                <small>
                  {placement.ltftPercent}% LTFT
                  {organisation ? ` · ${organisation.name}` : ""}
                  {trainingSite ? ` · ${trainingSite.name}` : ""}
                  {department ? ` · ${department.name}` : ""}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="panel" aria-label="Placement opportunities">
        <h2>Placement opportunities</h2>
        <ol data-testid="organisation-placement-opportunity-list">
          {governance.placementOpportunities.map((opportunity) => {
            const placement = governance.placements.find(
              (item) => item.id === opportunity.placementId,
            );
            return (
              <li key={opportunity.id}>
                <span>
                  {opportunity.opportunityType} · {opportunity.status}
                </span>
                <small>
                  {placement?.placementTitle ?? opportunity.placementId}
                  {opportunity.expectedExposureLevel
                    ? ` · ${opportunity.expectedExposureLevel}`
                    : ""}
                  {opportunity.description ? ` · ${opportunity.description}` : ""}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
    </section>
  );
}

function PortfolioTypeAdminPage(props: {
  status: string;
  portfolioTypes: PortfolioType[];
  portfolioTypeVersions: PortfolioTypeVersion[];
  onCreateReviewLayout: () => void;
}) {
  const hasReviewLayout = props.portfolioTypeVersions.some(
    (version) =>
      version.versionLabel === "2027 review layout" &&
      version.publicationStatus === "published",
  );

  return (
    <section className="grid">
      <GovernanceDashboard
        title="Portfolio types"
        testId="portfolio-types-dashboard"
        rows={[
          { label: "Portfolio types", value: props.portfolioTypes.length },
          {
            label: "Active types",
            value: props.portfolioTypes.filter((item) => item.status === "active")
              .length,
          },
          {
            label: "Type versions",
            value: props.portfolioTypeVersions.length,
          },
          {
            label: "Published versions",
            value: props.portfolioTypeVersions.filter(
              (item) => item.publicationStatus === "published",
            ).length,
          },
        ]}
      />
      <section className="panel form" aria-label="Portfolio type actions">
        <h2>Portfolio type controls</h2>
        <button
          type="button"
          disabled={hasReviewLayout}
          onClick={props.onCreateReviewLayout}
        >
          Publish review layout version
        </button>
        {hasReviewLayout ? (
          <p className="muted">The 2027 review layout version is published.</p>
        ) : null}
        <p className="muted" data-testid="portfolio-types-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Portfolio type list">
        <h2>Portfolio types</h2>
        <ol data-testid="portfolio-type-list">
          {props.portfolioTypes.map((portfolioType) => (
            <li key={portfolioType.id}>
              <span>
                {portfolioType.name} · {portfolioType.ownerRoleKey} ·{" "}
                {portfolioType.status}
              </span>
              <small>{portfolioType.description ?? "No description"}</small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Portfolio type versions">
        <h2>Portfolio type versions</h2>
        <ol data-testid="portfolio-type-version-list">
          {props.portfolioTypeVersions.map((version) => {
            const portfolioType = props.portfolioTypes.find(
              (item) => item.id === version.portfolioTypeId,
            );
            return (
              <li key={version.id}>
                <span>
                  {version.versionLabel} · {version.publicationStatus}
                </span>
                <small>
                  {portfolioType?.name ?? version.portfolioTypeId} ·{" "}
                  {version.effectiveFrom ?? "open effective date"}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
    </section>
  );
}

function ActivityTemplateAdminPage(props: {
  status: string;
  activityTemplates: ActivityTemplate[];
  activityTemplateVersions: ActivityTemplateVersion[];
  visibilityRules: ActivityTemplateVisibilityRule[];
  onCreateStructuredReflection: () => void;
}) {
  const hasStructuredReflection = props.activityTemplateVersions.some(
    (version) =>
      version.versionLabel === "2027 structured reflection" &&
      version.publicationStatus === "published",
  );

  return (
    <section className="grid">
      <GovernanceDashboard
        title="Activity templates"
        testId="activity-templates-dashboard"
        rows={[
          { label: "Templates", value: props.activityTemplates.length },
          {
            label: "Active templates",
            value: props.activityTemplates.filter((item) => item.status === "active")
              .length,
          },
          { label: "Template versions", value: props.activityTemplateVersions.length },
          {
            label: "Published versions",
            value: props.activityTemplateVersions.filter(
              (item) => item.publicationStatus === "published",
            ).length,
          },
          { label: "Visibility rules", value: props.visibilityRules.length },
        ]}
      />
      <section className="panel form" aria-label="Activity template actions">
        <h2>Template controls</h2>
        <button
          type="button"
          disabled={hasStructuredReflection}
          onClick={props.onCreateStructuredReflection}
        >
          Publish structured reflection template
        </button>
        {hasStructuredReflection ? (
          <p className="muted">The structured reflection template is published.</p>
        ) : null}
        <p className="muted" data-testid="activity-templates-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Activity template list">
        <h2>Templates</h2>
        <ol data-testid="activity-template-list">
          {props.activityTemplates.map((template) => (
            <li key={template.id}>
              <span>
                {template.name} · {template.activityType} · {template.status}
              </span>
              <small>{template.description ?? "No description"}</small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Activity template versions">
        <h2>Template versions</h2>
        <ol data-testid="activity-template-version-list">
          {props.activityTemplateVersions.map((version) => {
            const template = props.activityTemplates.find(
              (item) => item.id === version.activityTemplateId,
            );
            const fieldCount = Array.isArray(version.schema.fields)
              ? version.schema.fields.length
              : 0;
            return (
              <li key={version.id}>
                <span>
                  {version.versionLabel} · {version.publicationStatus}
                </span>
                <small>
                  {template?.name ?? version.activityTemplateId} · {fieldCount} fields
                </small>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="panel" aria-label="Activity template visibility">
        <h2>Visibility rules</h2>
        <ol data-testid="activity-template-visibility-list">
          {props.visibilityRules.map((rule) => {
            const version = props.activityTemplateVersions.find(
              (item) => item.id === rule.activityTemplateVersionId,
            );
            return (
              <li key={rule.id}>
                <span>
                  {rule.roleKey} · {rule.canCreate ? "create" : "read"} ·{" "}
                  {rule.status}
                </span>
                <small>
                  {version?.versionLabel ?? rule.activityTemplateVersionId}
                  {rule.canComment ? " · comment" : ""}
                  {rule.canMapToCurriculum ? " · map" : ""}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
    </section>
  );
}

function PortfolioSettingsPage(props: {
  status: string;
  settings: PortfolioSettings | null;
  onEnableStrict: () => void;
}) {
  const settings = props.settings;
  const strictEnabled = Boolean(
    settings?.requireAiRedactionBeforeSubmit &&
      settings.requireSupervisorAttestationForCaseImport &&
      !settings.allowExternalAssessors,
  );

  return (
    <section className="grid">
      <GovernanceDashboard
        title="Portfolio settings"
        testId="portfolio-settings-dashboard"
        rows={[
          {
            label: "Supervisor comments",
            value: settings?.allowSupervisorComments ? 1 : 0,
          },
          {
            label: "Private reflections",
            value: settings?.allowTraineePrivateReflections ? 1 : 0,
          },
          {
            label: "External assessors",
            value: settings?.allowExternalAssessors ? 1 : 0,
          },
          {
            label: "AI redaction required",
            value: settings?.requireAiRedactionBeforeSubmit ? 1 : 0,
          },
          {
            label: "Case import attestation",
            value: settings?.requireSupervisorAttestationForCaseImport ? 1 : 0,
          },
        ]}
      />
      <section className="panel form" aria-label="Portfolio settings actions">
        <h2>Settings controls</h2>
        <button
          type="button"
          disabled={!settings || strictEnabled}
          onClick={props.onEnableStrict}
        >
          Enable strict submission settings
        </button>
        {strictEnabled ? (
          <p className="muted">Strict submission settings are enabled.</p>
        ) : null}
        <p className="muted" data-testid="portfolio-settings-api-status">
          {props.status}
        </p>
      </section>
      {settings ? (
        <section className="panel" aria-label="Portfolio settings detail">
          <h2>Settings detail</h2>
          <ol data-testid="portfolio-settings-list">
            <li>
              <span>
                supervisor_comments ·{" "}
                {settings.allowSupervisorComments ? "enabled" : "disabled"}
              </span>
            </li>
            <li>
              <span>
                trainee_private_reflections ·{" "}
                {settings.allowTraineePrivateReflections ? "enabled" : "disabled"}
              </span>
            </li>
            <li>
              <span>
                external_assessors ·{" "}
                {settings.allowExternalAssessors ? "enabled" : "disabled"}
              </span>
            </li>
            <li>
              <span>
                ai_redaction_before_submit ·{" "}
                {settings.requireAiRedactionBeforeSubmit ? "required" : "optional"}
              </span>
            </li>
            <li>
              <span>
                case_import_attestation ·{" "}
                {settings.requireSupervisorAttestationForCaseImport
                  ? "required"
                  : "optional"}
              </span>
            </li>
          </ol>
        </section>
      ) : null}
    </section>
  );
}

function FolderReviewSetupPage(props: {
  status: string;
  trainingStages: TrainingStage[];
  portfolioFolders: PortfolioFolder[];
  reviewPeriods: ReviewPeriod[];
  onCreateLiaisonSetup: () => void;
}) {
  const hasLiaisonFolder = props.portfolioFolders.some(
    (folder) =>
      folder.name === "Liaison psychiatry placement folder" &&
      folder.status === "active",
  );

  return (
    <section className="grid">
      <GovernanceDashboard
        title="Folder review setup"
        testId="folder-review-setup-dashboard"
        rows={[
          { label: "Training stages", value: props.trainingStages.length },
          {
            label: "Active stages",
            value: props.trainingStages.filter((stage) => stage.status === "active")
              .length,
          },
          { label: "Portfolio folders", value: props.portfolioFolders.length },
          {
            label: "Placement folders",
            value: props.portfolioFolders.filter(
              (folder) => folder.folderType === "placement",
            ).length,
          },
          { label: "Review periods", value: props.reviewPeriods.length },
          {
            label: "Open review periods",
            value: props.reviewPeriods.filter(
              (period) => period.lockStatus === "open",
            ).length,
          },
        ]}
      />
      <section className="panel form" aria-label="Folder review setup actions">
        <h2>Folder review controls</h2>
        <button
          type="button"
          disabled={hasLiaisonFolder}
          onClick={props.onCreateLiaisonSetup}
        >
          Create liaison placement review setup
        </button>
        {hasLiaisonFolder ? (
          <p className="muted">The liaison placement review setup exists.</p>
        ) : null}
        <p className="muted" data-testid="folder-review-setup-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Training stages">
        <h2>Training stages</h2>
        <ol data-testid="training-stage-list">
          {props.trainingStages.map((stage) => (
            <li key={stage.id}>
              <span>
                {stage.code} · {stage.title} · {stage.status}
              </span>
              <small>
                {stage.startsOn ?? "open start"} to {stage.endsOn ?? "open end"} ·{" "}
                {stage.ltftPercent}% LTFT
              </small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Portfolio folders">
        <h2>Portfolio folders</h2>
        <ol data-testid="portfolio-folder-list">
          {props.portfolioFolders.map((folder) => {
            const stage = props.trainingStages.find(
              (item) => item.id === folder.trainingStageId,
            );
            return (
              <li key={folder.id}>
                <span>
                  {folder.name} · {folder.folderType} · {folder.status}
                </span>
                <small>
                  {stage?.code ?? "no stage"} · sort {folder.sortOrder}
                  {folder.includedInReviewsByDefault
                    ? " · review default"
                    : ""}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="panel" aria-label="Review periods">
        <h2>Review periods</h2>
        <ol data-testid="review-period-list">
          {props.reviewPeriods.map((period) => {
            const folder = props.portfolioFolders.find(
              (item) => item.id === period.folderId,
            );
            return (
              <li key={period.id}>
                <span>
                  {period.name} · {period.reviewType} · {period.lockStatus}
                </span>
                <small>
                  {folder?.name ?? "no folder"} · {period.startsOn ?? "open start"}{" "}
                  to {period.endsOn ?? "open end"}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
    </section>
  );
}

function CareerHistoryPage(props: {
  status: string;
  careerEntries: CareerEntry[];
  onCreateTrainingPost: () => void;
}) {
  const hasLiaisonTrainingPost = props.careerEntries.some(
    (entry) =>
      entry.title === "CT1 liaison psychiatry training post" &&
      entry.status === "active",
  );

  return (
    <section className="grid">
      <GovernanceDashboard
        title="Career history"
        testId="career-history-dashboard"
        rows={[
          { label: "Career entries", value: props.careerEntries.length },
          {
            label: "Active entries",
            value: props.careerEntries.filter((entry) => entry.status === "active")
              .length,
          },
          {
            label: "Training posts",
            value: props.careerEntries.filter(
              (entry) => entry.entryType === "training_post",
            ).length,
          },
          {
            label: "Verified entries",
            value: props.careerEntries.filter((entry) => entry.verifiedAt).length,
          },
        ]}
      />
      <section className="panel form" aria-label="Career history actions">
        <h2>Career history controls</h2>
        <button
          type="button"
          disabled={hasLiaisonTrainingPost}
          onClick={props.onCreateTrainingPost}
        >
          Create liaison training post
        </button>
        {hasLiaisonTrainingPost ? (
          <p className="muted">The liaison training post is already recorded.</p>
        ) : null}
        <p className="muted" data-testid="career-history-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Career history entries">
        <h2>Career entries</h2>
        <ol data-testid="career-history-list">
          {props.careerEntries.map((entry) => (
            <li key={entry.id}>
              <span>
                {entry.title} · {entry.entryType} · {entry.status}
              </span>
              <small>
                {entry.startsOn ?? "open start"} to {entry.endsOn ?? "open end"} ·{" "}
                {entry.ltftPercent}% LTFT
                {entry.verifiedByUserId ? ` · verified by ${entry.verifiedByUserId}` : ""}
              </small>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}

function IdentityGovernancePage(props: {
  status: string;
  governance: IdentityGovernanceView | null;
  permissionAudit: IdentityPermissionAuditReportView | null;
  onGrantAuditorRole: () => void;
  onAddTraineeCohortMembership: () => void;
  onLeaveCohortMembership: (membershipId: string) => void;
  onCreateDelegation: () => void;
  onRevokeDelegation: (delegationId: string) => void;
  onRequestSupportAccess: () => void;
  onApproveSupportAccess: (sessionId: string) => void;
  onRevokeSupportAccess: (sessionId: string) => void;
}) {
  const governance = props.governance;
  const permissionAudit = props.permissionAudit;
  const auditorRole = governance?.roleDefinitions.find(
    (role) => role.key === "auditor",
  );
  const hasAuditorBinding = Boolean(
    governance?.roleBindings.some(
      (binding) =>
        binding.userId === "auditor_1" &&
        binding.roleDefinitionId === auditorRole?.id &&
        binding.scopeType === "tenant" &&
        binding.status === "active",
    ),
  );
  const activeDelegation = governance?.delegations.find(
    (delegation) => delegation.status === "active",
  );
  const activeSupportSession = governance?.supportAccessSessions.find(
    (session) => session.status === "active",
  );
  const pendingSupportSession = governance?.supportAccessSessions.find(
    (session) => session.status === "pending",
  );
  const traineeCohortMembership = governance?.cohortMemberships.find(
    (membership) =>
      membership.userId === "trainee_1" && membership.status === "active",
  );

  if (!governance) {
    return (
      <section className="grid">
        <section className="panel" aria-label="Identity governance">
          <h2>Identity governance</h2>
          <p className="muted" data-testid="identity-governance-api-status">
            {props.status}
          </p>
        </section>
      </section>
    );
  }

  return (
    <section className="grid">
      <GovernanceDashboard
        title="Identity governance"
        testId="identity-governance-dashboard"
        rows={[
          { label: "User profiles", value: governance.summary.userProfiles },
          { label: "Active users", value: governance.summary.activeUsers },
          {
            label: "Completed profiles",
            value: governance.summary.completedProfiles,
          },
          {
            label: "Verified identifiers",
            value: governance.summary.verifiedIdentifiers,
          },
          {
            label: "Professional registrations",
            value: governance.summary.activeProfessionalRegistrations,
          },
          {
            label: "Role definitions",
            value: governance.summary.roleDefinitions,
          },
          {
            label: "Permission definitions",
            value: governance.summary.permissionDefinitions,
          },
          {
            label: "High risk permissions",
            value: governance.summary.highRiskPermissions,
          },
          {
            label: "Role permission defaults",
            value: governance.summary.rolePermissionDefaults,
          },
          {
            label: "Active role bindings",
            value: governance.summary.activeRoleBindings,
          },
          {
            label: "Active access grants",
            value: governance.summary.activeAccessGrants,
          },
          {
            label: "Active delegations",
            value: governance.summary.activeDelegations,
          },
          {
            label: "Active support sessions",
            value: governance.summary.activeSupportSessions,
          },
          {
            label: "Programmes",
            value: governance.summary.programmes,
          },
          {
            label: "Cohorts",
            value: governance.summary.cohorts,
          },
          {
            label: "Active cohort memberships",
            value: governance.summary.activeCohortMemberships,
          },
        ]}
      />
      <section className="panel form" aria-label="Identity governance actions">
        <h2>Identity controls</h2>
        <button
          type="button"
          disabled={hasAuditorBinding}
          onClick={props.onGrantAuditorRole}
        >
          Grant auditor role
        </button>
        {hasAuditorBinding ? (
          <p className="muted">The auditor already has tenant read access.</p>
        ) : null}
        <button
          type="button"
          disabled={Boolean(traineeCohortMembership)}
          onClick={props.onAddTraineeCohortMembership}
        >
          Add trainee to cohort
        </button>
        <button
          type="button"
          disabled={!traineeCohortMembership}
          onClick={() =>
            traineeCohortMembership
              ? props.onLeaveCohortMembership(traineeCohortMembership.id)
              : undefined
          }
        >
          End cohort membership
        </button>
        {traineeCohortMembership ? (
          <p className="muted">The trainee has an active cohort membership.</p>
        ) : null}
        <button
          type="button"
          disabled={Boolean(activeDelegation)}
          onClick={props.onCreateDelegation}
        >
          Create delegation
        </button>
        <button
          type="button"
          disabled={!activeDelegation}
          onClick={() =>
            activeDelegation
              ? props.onRevokeDelegation(activeDelegation.id)
              : undefined
          }
        >
          Revoke delegation
        </button>
        {activeDelegation ? (
          <p className="muted">An active delegation is already in force.</p>
        ) : null}
        <button
          type="button"
          disabled={Boolean(activeSupportSession || pendingSupportSession)}
          onClick={props.onRequestSupportAccess}
        >
          Request support access
        </button>
        <button
          type="button"
          disabled={!pendingSupportSession}
          onClick={() =>
            pendingSupportSession
              ? props.onApproveSupportAccess(pendingSupportSession.id)
              : undefined
          }
        >
          Approve support access
        </button>
        <button
          type="button"
          disabled={!activeSupportSession}
          onClick={() =>
            activeSupportSession
              ? props.onRevokeSupportAccess(activeSupportSession.id)
              : undefined
          }
        >
          Revoke support access
        </button>
        {activeSupportSession ? (
          <p className="muted">Revoke active support access before requesting another session.</p>
        ) : pendingSupportSession ? (
          <p className="muted">A support access request is waiting for approval.</p>
        ) : null}
        <p className="muted" data-testid="identity-governance-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="User profiles">
        <h2>User profiles</h2>
        <ol data-testid="identity-user-profile-list">
          {governance.userProfiles.map((profile) => (
            <li key={profile.userId}>
              <span>
                {profile.displayName} · {profile.status}
              </span>
              <small>
                {profile.userId} · {profile.primaryEmail} ·{" "}
                {profile.onboardingStatus}
              </small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Role bindings">
        <h2>Role bindings</h2>
        <ol data-testid="identity-role-binding-list">
          {governance.roleBindings.map((binding) => (
            <li key={binding.id}>
              <span>
                {binding.userId} · {binding.roleKey ?? binding.roleDefinitionId}
              </span>
              <small>
                {binding.scopeType} · {binding.status}
                {binding.assignmentReason
                  ? ` · ${binding.assignmentReason}`
                  : ""}
              </small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Permission defaults">
        <h2>Permission defaults</h2>
        <ol data-testid="identity-permission-default-list">
          {governance.rolePermissionDefaults.map((permissionDefault) => {
            const role = governance.roleDefinitions.find(
              (item) => item.id === permissionDefault.roleDefinitionId,
            );
            const permission = governance.permissionDefinitions.find(
              (item) => item.id === permissionDefault.permissionDefinitionId,
            );
            return (
              <li key={permissionDefault.id}>
                <span>
                  {role?.key ?? permissionDefault.roleDefinitionId} ·{" "}
                  {permission?.key ?? permissionDefault.permissionDefinitionId}
                </span>
                <small>
                  {permission?.riskLevel ?? "low"} ·{" "}
                  {permissionDefault.allowed ? "allowed" : "denied"} ·{" "}
                  {permissionDefault.status}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="panel" aria-label="Professional registrations">
        <h2>Registrations and identifiers</h2>
        <ol data-testid="identity-registration-list">
          {governance.professionalRegistrations.map((registration) => (
            <li key={registration.id}>
              <span>
                {registration.userId} · {registration.regulator} ·{" "}
                {registration.registrationStatus}
              </span>
              <small>
                {registration.profession} · {registration.registrationNumber}
                {registration.grade ? ` · ${registration.grade}` : ""}
              </small>
            </li>
          ))}
          {governance.userIdentifiers.map((identifier) => (
            <li key={identifier.id}>
              <span>
                {identifier.userId} · {identifier.identifierType}
              </span>
              <small>
                {identifier.issuingBody ?? "issuer"} ·{" "}
                {identifier.verifiedAt ? "verified" : "unverified"} ·{" "}
                {identifier.status}
              </small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Programme and cohort memberships">
        <h2>Programme memberships</h2>
        <ol data-testid="identity-cohort-membership-list">
          {governance.programmes.map((programme) => (
            <li key={programme.id}>
              <span>
                {programme.name} · {programme.status}
              </span>
              <small>
                {programme.programmeType}
                {programme.specialty ? ` · ${programme.specialty}` : ""}
              </small>
            </li>
          ))}
          {governance.cohorts.map((cohort) => {
            const programme = governance.programmes.find(
              (item) => item.id === cohort.programmeId,
            );
            return (
              <li key={cohort.id}>
                <span>
                  {cohort.name} · {cohort.status}
                </span>
                <small>{programme?.name ?? cohort.programmeId}</small>
              </li>
            );
          })}
          {governance.cohortMemberships.map((membership) => {
            const cohort = governance.cohorts.find(
              (item) => item.id === membership.cohortId,
            );
            return (
              <li key={membership.id}>
                <span>
                  {membership.userId} · {cohort?.name ?? membership.cohortId} ·{" "}
                  {membership.status}
                </span>
                <small>
                  {membership.portfolioId ?? "no portfolio"}
                  {membership.leftAt ? ` · left ${membership.leftAt}` : ""}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="panel" aria-label="Permission audit drill-down">
        <h2>Permission audit</h2>
        {!permissionAudit ? (
          <p className="muted">Loading permission audit...</p>
        ) : (
          <>
            <ul className="dashboard-list" data-testid="identity-permission-audit-dashboard">
              {[
                { label: "Audit entries", value: permissionAudit.summary.entries },
                { label: "Allowed decisions", value: permissionAudit.summary.allowed },
                { label: "Pending decisions", value: permissionAudit.summary.pending },
                { label: "Blocked decisions", value: permissionAudit.summary.blocked },
                { label: "High risk decisions", value: permissionAudit.summary.highRisk },
                { label: "Restricted decisions", value: permissionAudit.summary.restricted },
                { label: "Users covered", value: permissionAudit.summary.usersCovered },
              ].map((row) => (
                <li key={row.label}>
                  <span>{row.label}</span>
                  <strong>{row.value}</strong>
                </li>
              ))}
            </ul>
            <ol data-testid="identity-permission-audit-list">
              {permissionAudit.entries.slice(0, 16).map((entry) => (
                <li key={entry.id}>
                  <span>
                    {entry.displayName ?? entry.userId} · {entry.permissionKey} ·{" "}
                    {entry.decision}
                  </span>
                  <small>
                    {entry.sourceType} · {entry.sourceStatus} · {entry.scopeType} ·{" "}
                    {entry.riskLevel} · {entry.reason}
                  </small>
                  <small>{entry.evidence.join(" · ")}</small>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
      <section className="panel" aria-label="Access grants">
        <h2>Access grants</h2>
        <ol data-testid="identity-access-grant-list">
          {governance.accessGrants.map((grant) => (
            <li key={grant.id}>
              <span>
                {grant.granteeUserId} · {grant.permissionKey} · {grant.status}
              </span>
              <small>
                {grant.grantType} · {grant.resourceType} · {grant.resourceId}
              </small>
            </li>
          ))}
          {governance.delegations.map((delegation) => (
            <li key={delegation.id}>
              <span>
                {delegation.fromUserId} to {delegation.toUserId} ·{" "}
                {delegation.status}
              </span>
              <small>
                {delegation.permissionKey} · {delegation.scopeType}
              </small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Support access sessions">
        <h2>Support access</h2>
        <ol data-testid="identity-support-session-list">
          {governance.supportAccessSessions.map((session) => (
            <li key={session.id}>
              <span>
                {session.supportUserId} to {session.targetUserId} ·{" "}
                {session.status}
              </span>
              <small>
                {session.ticketReference ?? "ticket"} ·{" "}
                {session.readOnly ? "read only" : "write access"} ·{" "}
                {session.reason}
              </small>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}

function IntegrationGovernanceAuditPage(props: {
  status: string;
  audit: IntegrationGovernanceAuditView | null;
}) {
  const audit = props.audit;

  if (!audit) {
    return (
      <section className="grid">
        <section className="panel" aria-label="Integration governance audit">
          <h2>Integration governance audit</h2>
          <p className="muted" data-testid="integration-governance-api-status">
            {props.status}
          </p>
        </section>
      </section>
    );
  }

  const summary = audit.summary;
  const recentSyncRuns = audit.syncRuns.slice(0, 5);
  const recentWebhookEvents = audit.webhookEvents.slice(0, 5);
  const recentProvenanceRecords = audit.provenanceRecords.slice(0, 5);
  const recentSecurityEvents = audit.securityEvents.slice(0, 5);

  return (
    <section className="grid">
      <GovernanceDashboard
        title="Integration governance audit"
        testId="integration-governance-audit-dashboard"
        rows={[
          { label: "Active connections", value: summary.activeConnections },
          {
            label: "Data sharing agreements",
            value: summary.dataSharingAgreements,
          },
          {
            label: "Revoked imported cases",
            value: summary.revokedImportedCases,
          },
          { label: "Provenance records", value: summary.provenanceRecords },
          {
            label: "Raw identifier records",
            value: summary.rawIdentifierRecords,
          },
          { label: "Integration sync runs", value: summary.syncRuns },
          { label: "Failed sync runs", value: summary.failedSyncRuns },
          { label: "Webhook events", value: summary.webhookEvents },
          {
            label: "Failed webhook events",
            value: summary.failedWebhookEvents,
          },
          { label: "MCP clients", value: summary.mcpClients },
          { label: "MCP tools", value: summary.mcpTools },
          { label: "High risk MCP tools", value: summary.highRiskMcpTools },
          {
            label: "MCP tool permissions",
            value: summary.mcpToolPermissions,
          },
          {
            label: "MCP approval requests",
            value: summary.mcpApprovalRequests,
          },
          { label: "Security events", value: summary.securityEvents },
        ]}
      />
      <section className="panel" aria-label="Integration governance findings">
        <h2>Governance findings</h2>
        <p className="muted" data-testid="integration-governance-api-status">
          {props.status}
        </p>
        <ol data-testid="integration-governance-finding-list">
          {audit.findings.map((finding) => (
            <li key={finding.key}>
              <span>
                {finding.key} · {finding.severity}
              </span>
              <small>
                {finding.resourceType} · {finding.message}
              </small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="MCP governance audit">
        <h2>MCP governance</h2>
        <ol data-testid="integration-governance-mcp-list">
          {audit.mcp.tools.map((tool) => (
            <li key={tool.id}>
              <span>
                {tool.toolName} · {tool.riskLevel} · {tool.status}
              </span>
              <small>
                {tool.requiresHumanApproval
                  ? "Human approval required"
                  : "No human approval required"}
              </small>
            </li>
          ))}
          {audit.mcp.permissions.map((permission) => (
            <li key={permission.id}>
              <span>
                {permission.permissionKey} · {permission.scopeType} ·{" "}
                {permission.status}
              </span>
              <small>{permission.scopeId}</small>
            </li>
          ))}
          {audit.mcp.invocations.map((invocation) => (
            <li key={invocation.id}>
              <span>
                {invocation.toolId} · {invocation.status}
              </span>
              <small>
                {invocation.humanApprovalRequired
                  ? "Human approval requested"
                  : "No human approval requested"}
              </small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Integration sync audit">
        <h2>Webhook and sync audit</h2>
        <ol data-testid="integration-governance-sync-list">
          {recentSyncRuns.map((run) => (
            <li key={run.id}>
              <span>
                {run.syncType} · {run.status}
              </span>
              <small>
                processed {run.recordsProcessed} · failed {run.recordsFailed}
              </small>
            </li>
          ))}
          {recentWebhookEvents.map((event) => (
            <li key={event.id}>
              <span>
                {event.eventType} · {event.processingStatus}
              </span>
              <small>{event.externalEventId}</small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Provenance controls">
        <h2>Provenance controls</h2>
        <ol data-testid="integration-governance-provenance-list">
          {recentProvenanceRecords.map((record) => (
            <li key={record.id}>
              <span>
                {record.sourceSystem} · {record.activityType}
              </span>
              <small>
                {record.targetResourceType} · {record.targetResourceId}
              </small>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel" aria-label="Integration security trail">
        <h2>Security trail</h2>
        <ol data-testid="integration-governance-security-list">
          {recentSecurityEvents.map((event) => (
            <li key={event.id}>
              <span>
                {event.eventType} · {event.severity}
              </span>
              <small>
                {event.userId ?? "system"} ·{" "}
                {String(event.metadata.source ?? "security")}
              </small>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}

function AiPolicyGovernancePage(props: {
  status: string;
  governance: AiPolicyGovernanceView | null;
}) {
  const governance = props.governance;
  return (
    <section className="grid" data-testid="ai-policy-governance-page">
      <section className="panel">
        <h2>AI policy</h2>
        <p className="muted" data-testid="ai-policy-status">
          {props.status}
        </p>
        {!governance ? (
          <p className="muted">No AI policy loaded.</p>
        ) : (
          <ol data-testid="ai-policy-list">
            <li>
              <span>
                {governance.policy.policyKey} · {governance.policy.status}
              </span>
              <small>
                allowed purposes {governance.policy.allowedPurposes.length} ·
                human review{" "}
                {governance.policy.requireHumanReview ? "required" : "optional"}
              </small>
              <small>
                external model{" "}
                {governance.policy.allowExternalModel ? "allowed" : "blocked"} ·
                retention {governance.policy.dataRetentionDays} days
              </small>
            </li>
          </ol>
        )}
      </section>
      <section className="panel">
        <h2>Allowed purposes</h2>
        {!governance ? (
          <p className="muted">No purposes loaded.</p>
        ) : (
          <ol data-testid="ai-policy-purpose-list">
            {governance.policy.allowedPurposes.map((purpose) => (
              <li key={purpose}>
                <span>{purpose}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel">
        <h2>Model profile</h2>
        {!governance ? (
          <p className="muted">No model profile loaded.</p>
        ) : (
          <ol data-testid="ai-model-profile-list">
            <li>
              <span>
                {governance.modelProfile.provider} ·{" "}
                {governance.modelProfile.modelName}
              </span>
              <small>
                {governance.modelProfile.modelVersion ?? "unversioned"} ·{" "}
                {governance.modelProfile.dataRegion ?? "no region"} ·{" "}
                {governance.modelProfile.status}
              </small>
              <small>
                PHI{" "}
                {governance.modelProfile.allowedForPhi ? "allowed" : "blocked"}{" "}
                · student data{" "}
                {governance.modelProfile.allowedForStudentData
                  ? "allowed"
                  : "blocked"}
              </small>
            </li>
          </ol>
        )}
      </section>
      <section className="panel">
        <h2>Prompt version</h2>
        {!governance ? (
          <p className="muted">No prompt template loaded.</p>
        ) : (
          <ol data-testid="ai-prompt-template-list">
            <li>
              <span>
                {governance.promptTemplate.key} ·{" "}
                {governance.promptTemplate.versionLabel}
              </span>
              <small>
                {governance.promptTemplate.purpose} ·{" "}
                {governance.promptTemplate.status}
              </small>
            </li>
          </ol>
        )}
      </section>
    </section>
  );
}

function AiUsagePage(props: {
  status: string;
  usageLedger: AiUsageLedgerView[];
  modelRuns: AiModelRunView[];
  jobs: AiJobView[];
}) {
  const totalTokens = props.usageLedger.reduce(
    (sum, usage) => sum + usage.tokenCount,
    0,
  );

  return (
    <section className="grid" data-testid="ai-usage-page">
      <section className="panel">
        <h2>AI usage</h2>
        <p className="muted" data-testid="ai-usage-status">
          {props.status}
        </p>
        <div data-testid="ai-usage-summary">
          <strong>{totalTokens} tokens</strong>
          <small>{props.usageLedger.length} ledger rows</small>
        </div>
      </section>
      <section className="panel" aria-label="AI usage ledger">
        <h2>Usage ledger</h2>
        {props.usageLedger.length === 0 ? (
          <p className="muted">No AI usage ledger rows yet.</p>
        ) : (
          <ol data-testid="dedicated-ai-usage-ledger-list">
            {props.usageLedger.map((usage, index) => (
              <li key={`${usage.suggestionId ?? "usage"}-${index}`}>
                <span>
                  {usage.purpose} · {usage.tokenCount} tokens
                </span>
                <small>
                  {usage.estimatedCost} ·{" "}
                  {usage.billable ? "billable" : "not billable"} ·{" "}
                  {usage.userId}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="AI usage model runs">
        <h2>Model runs</h2>
        {props.modelRuns.length === 0 ? (
          <p className="muted">No AI model runs yet.</p>
        ) : (
          <ol data-testid="dedicated-ai-model-run-list">
            {props.modelRuns.map((run, index) => (
              <li key={`${run.suggestionId ?? "run"}-${index}`}>
                <span>
                  {run.modelProvider} · {run.modelName}
                </span>
                <small>
                  {run.promptVersion} · tokens {run.tokenInputCount}/
                  {run.tokenOutputCount} · {run.estimatedCost} · latency{" "}
                  {run.latencyMs}ms
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="AI usage jobs">
        <h2>AI jobs</h2>
        {props.jobs.length === 0 ? (
          <p className="muted">No AI jobs yet.</p>
        ) : (
          <ol data-testid="dedicated-ai-job-list">
            {props.jobs.map((job) => (
              <li key={job.id}>
                <span>
                  {job.purpose} · {job.status}
                </span>
                <small>
                  {job.inputResourceType} · {job.requestedByUserId}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function PromptVersionsPage(props: {
  status: string;
  governance: AiPolicyGovernanceView | null;
}) {
  const governance = props.governance;

  return (
    <section className="grid" data-testid="prompt-versions-page">
      <section className="panel">
        <h2>Prompt versions</h2>
        <p className="muted" data-testid="prompt-versions-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="Prompt version registry">
        <h2>Prompt registry</h2>
        {!governance ? (
          <p className="muted">No prompt template loaded.</p>
        ) : (
          <ol data-testid="dedicated-prompt-template-list">
            <li>
              <span>
                {governance.promptTemplate.key} ·{" "}
                {governance.promptTemplate.versionLabel}
              </span>
              <small>
                {governance.promptTemplate.purpose} ·{" "}
                {governance.promptTemplate.status}
              </small>
            </li>
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Prompt model profile">
        <h2>Model profile</h2>
        {!governance ? (
          <p className="muted">No model profile loaded.</p>
        ) : (
          <ol data-testid="dedicated-prompt-model-profile-list">
            <li>
              <span>
                {governance.modelProfile.provider} ·{" "}
                {governance.modelProfile.modelName}
              </span>
              <small>
                {governance.modelProfile.modelVersion ?? "unversioned"} ·{" "}
                {governance.modelProfile.dataRegion ?? "no region"} ·{" "}
                {governance.modelProfile.status}
              </small>
            </li>
          </ol>
        )}
      </section>
      <section className="panel" aria-label="Prompt policy purposes">
        <h2>Allowed purposes</h2>
        {!governance ? (
          <p className="muted">No purposes loaded.</p>
        ) : (
          <ol data-testid="dedicated-prompt-purpose-list">
            {governance.policy.allowedPurposes.map((purpose) => (
              <li key={purpose}>
                <span>{purpose}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function AiGovernancePage(props: {
  status: string;
  suggestions: AiSuggestionView[];
  jobs: AiJobView[];
  modelRuns: AiModelRunView[];
  usageLedger: AiUsageLedgerView[];
  evidenceSummaries: AiEvidenceSummaryView[];
  redactionFindings: AiRedactionFindingView[];
  auditEvents: AiAuditEventView[];
  auditReadEvents: AiAuditReadEventView[];
  onRunRedactionScan: () => void;
  onReviewRedactionFinding: (
    status: "accepted" | "false_positive" | "human_approved",
  ) => void;
  onCreateSuggestion: () => void;
  onCreateEvidenceQualityFeedback: () => void;
  onCreatePortfolioGapSummary: () => void;
  onCreatePdpSuggestion: () => void;
  onCreateCertificateExtraction: () => void;
  onCreateFormPrefill: () => void;
  onCreateCurriculumCrosswalk: () => void;
  onCreateAdminReporting: () => void;
  onCreateCaseLogDeidentification: () => void;
  onCreateSupervisorSummary: () => void;
  onCreateArcpSummary: () => void;
  onAcceptSuggestion: () => void;
  onAcceptArcpSummaryAsNote: () => void;
  onEditArcpSummary: () => void;
  onRejectArcpSummary: () => void;
}) {
  const hasMappingSuggestion = props.suggestions.some(
    (suggestion) => suggestion.suggestionType === "mapping",
  );
  const hasEvidenceQualityFeedback = props.suggestions.some(
    (suggestion) => suggestion.suggestionType === "evidence_quality",
  );
  const hasPortfolioGapSummary = props.suggestions.some(
    (suggestion) => suggestion.suggestionType === "portfolio_gap_summary",
  );
  const hasPdpSuggestion = props.suggestions.some(
    (suggestion) => suggestion.suggestionType === "pdp_suggestion",
  );
  const hasCertificateExtraction = props.suggestions.some(
    (suggestion) => suggestion.suggestionType === "certificate_extraction",
  );
  const hasFormPrefill = props.suggestions.some(
    (suggestion) => suggestion.suggestionType === "form_prefill",
  );
  const hasCurriculumCrosswalk = props.suggestions.some(
    (suggestion) => suggestion.suggestionType === "curriculum_crosswalk",
  );
  const hasAdminReporting = props.suggestions.some(
    (suggestion) => suggestion.suggestionType === "admin_reporting",
  );
  const hasCaseLogDeidentification = props.suggestions.some(
    (suggestion) => suggestion.suggestionType === "case_log_deidentification",
  );
  const hasSupervisorSummary = props.suggestions.some(
    (suggestion) => suggestion.suggestionType === "supervisor_summary",
  );
  const hasActiveArcpSummary = props.suggestions.some(
    (suggestion) =>
      suggestion.suggestionType === "arcp_summary" &&
      suggestion.status !== "rejected",
  );
  const hasPendingMappingSuggestion = props.suggestions.some(
    (suggestion) =>
      suggestion.status === "pending" &&
      suggestion.suggestionType === "mapping",
  );
  const hasPendingArcpSummary = props.suggestions.some(
    (suggestion) =>
      suggestion.status === "pending" &&
      suggestion.suggestionType === "arcp_summary",
  );
  const hasRedactionFinding = props.redactionFindings.length > 0;
  const hasOpenRedactionFinding = props.redactionFindings.some(
    (finding) => finding.status === "open",
  );
  return (
    <section className="grid">
      <section className="panel form" aria-label="AI governance actions">
        <h2>AI governance</h2>
        <button
          type="button"
          disabled={hasRedactionFinding}
          onClick={props.onRunRedactionScan}
        >
          Run redaction scan
        </button>
        <button
          type="button"
          disabled={!hasOpenRedactionFinding}
          onClick={() => props.onReviewRedactionFinding("accepted")}
        >
          Accept redaction finding
        </button>
        <button
          type="button"
          disabled={!hasOpenRedactionFinding}
          onClick={() => props.onReviewRedactionFinding("false_positive")}
        >
          Mark redaction false positive
        </button>
        <button
          type="button"
          disabled={!hasOpenRedactionFinding}
          onClick={() => props.onReviewRedactionFinding("human_approved")}
        >
          Human approve redaction finding
        </button>
        <button
          type="button"
          disabled={hasMappingSuggestion}
          onClick={props.onCreateSuggestion}
        >
          Create mapping suggestion
        </button>
        <button
          type="button"
          disabled={hasEvidenceQualityFeedback}
          onClick={props.onCreateEvidenceQualityFeedback}
        >
          Generate evidence feedback
        </button>
        <button
          type="button"
          disabled={hasPortfolioGapSummary}
          onClick={props.onCreatePortfolioGapSummary}
        >
          Generate portfolio gap summary
        </button>
        <button
          type="button"
          disabled={hasPdpSuggestion}
          onClick={props.onCreatePdpSuggestion}
        >
          Generate PDP suggestion
        </button>
        <button
          type="button"
          disabled={hasCertificateExtraction}
          onClick={props.onCreateCertificateExtraction}
        >
          Extract certificate metadata
        </button>
        <button
          type="button"
          disabled={hasFormPrefill}
          onClick={props.onCreateFormPrefill}
        >
          Generate form pre-fill
        </button>
        <button
          type="button"
          disabled={hasCurriculumCrosswalk}
          onClick={props.onCreateCurriculumCrosswalk}
        >
          Generate curriculum crosswalk
        </button>
        <button
          type="button"
          disabled={hasAdminReporting}
          onClick={props.onCreateAdminReporting}
        >
          Generate admin report query
        </button>
        <button
          type="button"
          disabled={hasCaseLogDeidentification}
          onClick={props.onCreateCaseLogDeidentification}
        >
          Generate case log de-identification
        </button>
        <button
          type="button"
          disabled={hasSupervisorSummary}
          onClick={props.onCreateSupervisorSummary}
        >
          Generate supervisor summary
        </button>
        <button
          type="button"
          disabled={hasActiveArcpSummary}
          onClick={props.onCreateArcpSummary}
        >
          Generate ARCP summary
        </button>
        <button
          type="button"
          disabled={!hasPendingMappingSuggestion}
          onClick={props.onAcceptSuggestion}
        >
          Accept pending suggestion
        </button>
        <button
          type="button"
          disabled={!hasPendingArcpSummary}
          onClick={props.onAcceptArcpSummaryAsNote}
        >
          Accept ARCP summary as note
        </button>
        <button
          type="button"
          disabled={!hasPendingArcpSummary}
          onClick={props.onEditArcpSummary}
        >
          Edit ARCP summary draft
        </button>
        <button
          type="button"
          disabled={!hasPendingArcpSummary}
          onClick={props.onRejectArcpSummary}
        >
          Reject ARCP summary
        </button>
        {hasMappingSuggestion ? (
          <p className="muted">An AI mapping suggestion already exists.</p>
        ) : null}
        {hasEvidenceQualityFeedback ? (
          <p className="muted">AI evidence feedback already exists.</p>
        ) : null}
        {hasPortfolioGapSummary ? (
          <p className="muted">AI portfolio gap summary already exists.</p>
        ) : null}
        {hasPdpSuggestion ? (
          <p className="muted">AI PDP suggestion already exists.</p>
        ) : null}
        {hasCertificateExtraction ? (
          <p className="muted">AI certificate extraction already exists.</p>
        ) : null}
        {hasFormPrefill ? (
          <p className="muted">AI form pre-fill already exists.</p>
        ) : null}
        {hasCurriculumCrosswalk ? (
          <p className="muted">AI curriculum crosswalk already exists.</p>
        ) : null}
        {hasAdminReporting ? (
          <p className="muted">AI admin report query already exists.</p>
        ) : null}
        {hasCaseLogDeidentification ? (
          <p className="muted">AI case log de-identification already exists.</p>
        ) : null}
        {hasSupervisorSummary ? (
          <p className="muted">AI supervisor summary already exists.</p>
        ) : null}
        {hasActiveArcpSummary ? (
          <p className="muted">An AI ARCP summary already exists.</p>
        ) : null}
        {hasRedactionFinding ? (
          <p className="muted">An AI redaction finding already exists.</p>
        ) : null}
        <p className="muted" data-testid="ai-api-status">
          {props.status}
        </p>
      </section>
      <section className="panel" aria-label="AI suggestions">
        <h2>Suggestions</h2>
        {props.suggestions.length === 0 ? (
          <p className="muted">No AI suggestions yet.</p>
        ) : (
          <ol data-testid="ai-suggestion-list">
            {props.suggestions.map((suggestion) => (
              <li key={suggestion.id}>
                <span>
                  {suggestion.suggestionType} · {suggestion.status}
                </span>
                <small>
                  {suggestion.label} · {suggestion.confidence}
                </small>
                {suggestion.reviewedByUserId ? (
                  <small>
                    review {suggestion.reviewedByUserId} ·{" "}
                    {suggestion.reviewedAt ?? "no timestamp"}
                  </small>
                ) : null}
                {suggestion.suggestion?.summaryText ? (
                  <small>
                    {suggestion.suggestion.summaryText} · citations{" "}
                    {suggestion.suggestion.citedActivityIds?.length ?? 0} ·{" "}
                    {suggestion.suggestion.source}
                  </small>
                ) : null}
                {suggestion.suggestion?.feedbackText ? (
                  <small>
                    {suggestion.suggestion.feedbackText} ·{" "}
                    {suggestion.suggestion.source}
                  </small>
                ) : null}
                {suggestion.suggestion?.gapSummaryText ? (
                  <small>
                    {suggestion.suggestion.gapSummaryText} ·{" "}
                    {suggestion.suggestion.readinessStatus} · blockers{" "}
                    {suggestion.suggestion.blockers?.length ?? 0} · warnings{" "}
                    {suggestion.suggestion.warnings?.length ?? 0}
                  </small>
                ) : null}
                {suggestion.suggestion?.pdpTitle ? (
                  <small>
                    {suggestion.suggestion.pdpTitle} ·{" "}
                    {suggestion.suggestion.objective}
                  </small>
                ) : null}
                {suggestion.suggestion?.certificateName ? (
                  <small>
                    {suggestion.suggestion.certificateName} ·{" "}
                    {suggestion.suggestion.provider} ·{" "}
                    {suggestion.suggestion.expiresOn}
                  </small>
                ) : null}
                {suggestion.suggestion?.targetFormType ? (
                  <small>
                    {suggestion.suggestion.targetFormType} · fields{" "}
                    {suggestion.suggestion.suggestedAnswers?.length ?? 0} ·{" "}
                    {suggestion.suggestion.source}
                  </small>
                ) : null}
                {suggestion.suggestion?.crosswalkName ? (
                  <small>
                    {suggestion.suggestion.crosswalkName} · mappings{" "}
                    {suggestion.suggestion.crosswalkItems?.length ?? 0} ·{" "}
                    {suggestion.suggestion.newCurriculumVersionId}
                  </small>
                ) : null}
                {suggestion.suggestion?.reportTitle ? (
                  <small>
                    {suggestion.suggestion.reportTitle} · plan steps{" "}
                    {suggestion.suggestion.queryPlan?.length ?? 0} ·{" "}
                    {suggestion.suggestion.source}
                  </small>
                ) : null}
                {suggestion.suggestion?.deidentifiedTitle ? (
                  <small>
                    {suggestion.suggestion.deidentifiedTitle} · redactions{" "}
                    {suggestion.suggestion.redactionActions?.length ?? 0} ·{" "}
                    {suggestion.suggestion.source}
                  </small>
                ) : null}
                {suggestion.suggestion?.supervisorSummaryTitle ? (
                  <small>
                    {suggestion.suggestion.supervisorSummaryTitle} · PDP items{" "}
                    {suggestion.suggestion.pdpItemCount ?? 0} ·{" "}
                    {suggestion.suggestion.source}
                  </small>
                ) : null}
                {suggestion.suggestion?.review?.rationale ? (
                  <small>
                    {suggestion.suggestion.review.decision} ·{" "}
                    {suggestion.suggestion.review.rationale}
                  </small>
                ) : null}
                {suggestion.suggestion?.edit?.rationale ? (
                  <small>
                    edited · {suggestion.suggestion.edit.rationale} ·{" "}
                    {suggestion.suggestion.edit.originalSummaryText}
                  </small>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="AI jobs">
        <h2>Jobs</h2>
        {props.jobs.length === 0 ? (
          <p className="muted">No AI jobs yet.</p>
        ) : (
          <ol data-testid="ai-job-list">
            {props.jobs.map((job) => (
              <li key={job.id}>
                <span>
                  {job.purpose} · {job.status}
                </span>
                <small>
                  {job.inputResourceType} · {job.requestedByUserId}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="AI model runs">
        <h2>Model runs</h2>
        {props.modelRuns.length === 0 ? (
          <p className="muted">No model runs yet.</p>
        ) : (
          <ol data-testid="ai-model-run-list">
            {props.modelRuns.map((run, index) => (
              <li key={`${run.suggestionId ?? "run"}-${index}`}>
                <span>
                  {run.modelProvider} · {run.modelName}
                </span>
                <small>
                  {run.promptVersion} · tokens {run.tokenInputCount}/
                  {run.tokenOutputCount} · {run.estimatedCost} · latency{" "}
                  {run.latencyMs}ms
                </small>
                <small>
                  input {run.inputHash.slice(0, 12)} · output{" "}
                  {run.outputHash.slice(0, 12)} · {run.createdAt}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="AI usage ledger">
        <h2>Usage ledger</h2>
        {props.usageLedger.length === 0 ? (
          <p className="muted">No AI usage ledger rows yet.</p>
        ) : (
          <ol data-testid="ai-usage-ledger-list">
            {props.usageLedger.map((usage, index) => (
              <li key={`${usage.suggestionId ?? "usage"}-${index}`}>
                <span>
                  {usage.purpose} · {usage.tokenCount} tokens
                </span>
                <small>
                  {usage.estimatedCost} ·{" "}
                  {usage.billable ? "billable" : "not billable"} ·{" "}
                  {usage.userId}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="AI evidence summaries">
        <h2>Evidence summaries</h2>
        {props.evidenceSummaries.length === 0 ? (
          <p className="muted">No AI evidence summaries yet.</p>
        ) : (
          <ol data-testid="ai-evidence-summary-list">
            {props.evidenceSummaries.map((summary) => (
              <li key={summary.id}>
                <span>
                  {summary.summaryType} · {summary.status}
                </span>
                <small>
                  citations {summary.citedActivityIds.length} ·{" "}
                  {summary.sourceSuggestionId}
                </small>
                {(summary.reviewedByUserId || summary.reviewRationale) && (
                  <small>
                    review {summary.reviewedByUserId ?? "unknown reviewer"} ·{" "}
                    {summary.reviewRationale ?? "no rationale"} ·{" "}
                    {summary.reviewedAt ?? "no timestamp"}
                  </small>
                )}
                <small>{summary.summaryText}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="AI redaction findings">
        <h2>Redaction findings</h2>
        {props.redactionFindings.length === 0 ? (
          <p className="muted">No AI redaction findings yet.</p>
        ) : (
          <ol data-testid="ai-redaction-finding-list">
            {props.redactionFindings.map((finding) => (
              <li key={finding.id}>
                <span>
                  {finding.findingType} · {finding.severity} · {finding.status}
                </span>
                <small>
                  {finding.suggestedReplacement} · {finding.activityId}
                </small>
                {finding.reviewedByUserId ? (
                  <small>
                    {finding.reviewedByUserId}
                    {finding.reviewedAt
                      ? ` · ${finding.reviewedAt.slice(0, 19)}`
                      : ""}
                  </small>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="AI audit events">
        <h2>Audit events</h2>
        {props.auditEvents.length === 0 ? (
          <p className="muted">No AI audit events yet.</p>
        ) : (
          <ol data-testid="ai-audit-list">
            {props.auditEvents.map((event, index) => (
              <li key={`${event.actorUserId}-${event.action}-${index}`}>
                <span>
                  {event.action} · {event.resourceType}
                </span>
                <small>
                  {event.actorUserId} · {event.occurredAt ?? "no timestamp"}
                </small>
                <small>role {event.actorRoleKey ?? "unknown"}</small>
                <small>resource {event.resourceId}</small>
                <small>portfolio {event.portfolioId ?? "unknown"}</small>
                <small>organisation {event.organisationId ?? "unknown"}</small>
                <small>request {event.requestId ?? "unknown"}</small>
                <small>client {event.ipAddress ?? "unknown"}</small>
                <small>agent {event.userAgent ?? "unknown"}</small>
                <small>
                  payload before {event.beforeJsonb ? "yes" : "none"} · after{" "}
                  {event.afterJsonb ? "yes" : "none"}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-label="AI audit read events">
        <h2>Audit read events</h2>
        {props.auditReadEvents.length === 0 ? (
          <p className="muted">No AI audit read events yet.</p>
        ) : (
          <ol data-testid="ai-audit-read-list">
            {props.auditReadEvents.map((event) => (
              <li key={event.id}>
                <span>
                  {event.resourceType} · {event.reason ?? "no reason"}
                </span>
                <small>
                  {event.actorUserId} · {event.occurredAt ?? "no timestamp"}
                </small>
                <small>resource {event.resourceId}</small>
                <small>portfolio {event.portfolioId ?? "unknown"}</small>
                <small>client {event.ipAddress ?? "unknown"}</small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}

function routeClick(
  event: MouseEvent<HTMLAnchorElement>,
  navigate: (path: string) => void,
) {
  event.preventDefault();
  navigate(event.currentTarget.pathname);
}

function publicPatientFeedbackToken(path: string) {
  const prefix = "/patient-feedback/";
  return path.startsWith(prefix)
    ? decodeURIComponent(path.slice(prefix.length))
    : null;
}

function trimPatientFeedbackContact(contact: PatientFeedbackContactInput) {
  return {
    ...contact,
    email: contact.email.trim(),
    phone: contact.phone.trim(),
  };
}

async function executeWorkflow(
  key: WorkflowKey,
): Promise<Omit<WorkflowResult, "id">> {
  switch (key) {
    case "assessment": {
      const created = (await postJson("/api/v1/assessment-requests", {
        assessorEmail: "assessor@example.com",
      })) as { request?: { id?: string }; token?: string };
      if (!created.request?.id || !created.token)
        throw new Error("Assessment response was incomplete.");
      await postJson(
        `/api/v1/assessment-requests/${created.request.id}/submit`,
        {
          token: created.token,
        },
      );
      return {
        label: workflowLabel(key),
        status: "Submitted",
        detail: "External WPBA request submitted.",
      };
    }
    case "reviewRequest":
      await postJson("/api/v1/portfolios/demo/review-requests");
      return {
        label: workflowLabel(key),
        status: "Created",
        detail: "Supervisor review request opened.",
      };
    case "supervisorReport":
      await postJson("/api/v1/portfolios/demo/supervisor-reports");
      return {
        label: workflowLabel(key),
        status: "Submitted",
        detail: "Educational supervisor report saved.",
      };
    case "msfRelease":
      await postJson("/api/v1/portfolios/demo/msf/release");
      return {
        label: workflowLabel(key),
        status: "Released",
        detail: "MSF report released to portfolio.",
      };
    case "arcpAcknowledge":
      await postJson("/api/v1/portfolios/demo/arcp/acknowledge");
      return {
        label: workflowLabel(key),
        status: "Acknowledged",
        detail: "ARCP outcome acknowledged.",
      };
    case "aiSuggestion": {
      const created = (await postJson("/api/v1/ai/suggestions")) as {
        suggestion?: { id?: string };
      };
      if (!created.suggestion?.id)
        throw new Error("AI suggestion response was incomplete.");
      await patchJson(`/api/v1/ai/suggestions/${created.suggestion.id}`);
      return {
        label: workflowLabel(key),
        status: "Accepted",
        detail: "AI mapping suggestion accepted.",
      };
    }
    case "export":
      await postJson("/api/v1/exports");
      return {
        label: workflowLabel(key),
        status: "Requested",
        detail: "Portfolio export job created.",
      };
    case "hospitalImport":
      await postJson("/api/v1/hospital/case-transfers/import");
      return {
        label: workflowLabel(key),
        status: "Imported",
        detail: "De-identified case imported.",
      };
    case "mcpInvocation":
      await postJson("/api/v1/mcp/invocations");
      return {
        label: workflowLabel(key),
        status: "Approval requested",
        detail: "MCP invocation is awaiting review.",
      };
  }
}

function workflowLabel(key: WorkflowKey) {
  return (
    {
      assessment: "WPBA",
      reviewRequest: "Review request",
      supervisorReport: "Supervisor report",
      msfRelease: "MSF report",
      arcpAcknowledge: "ARCP outcome",
      aiSuggestion: "AI suggestion",
      export: "Export",
      hospitalImport: "Hospital import",
      mcpInvocation: "MCP invocation",
    } satisfies Record<WorkflowKey, string>
  )[key];
}

async function postJson(path: string, body?: unknown) {
  return requestJson(path, "POST", body);
}

async function postFormData(path: string, body: FormData) {
  const response = await fetch(path, {
    method: "POST",
    body,
  });

  if (!response.ok) {
    throw new Error(`POST ${path} failed with ${response.status}`);
  }

  return response.json();
}

async function patchJson(path: string, body?: unknown) {
  return requestJson(path, "PATCH", body);
}

async function refreshRoleData(
  setRuntimeState: (state: RuntimeState) => void,
  setWorklists: (worklists: RoleWorklists) => void,
) {
  const [state, worklists] = (await Promise.all([
    getJson("/api/v1/runtime-state"),
    getJson("/api/v1/work-queues"),
  ])) as [Partial<RuntimeState>, Partial<RoleWorklists>];
  setRuntimeState({ ...emptyRuntimeState, ...state });
  setWorklists({ ...emptyRoleWorklists, ...worklists });
}

async function refreshPortfolioDashboardSnapshots(
  setDashboardSnapshots: (snapshots: PortfolioDashboardSnapshotView[]) => void,
) {
  const body = (await getJson(
    "/api/v1/portfolios/demo/dashboard-snapshots",
  )) as {
    snapshots?: PortfolioDashboardSnapshotView[];
  };
  setDashboardSnapshots(body.snapshots ?? []);
}

async function refreshPdpItems(
  setPdpItems: (items: PdpItem[]) => void,
  setPdpCurriculumMappings: (mappings: PdpCurriculumMapping[]) => void,
  setPdpActions: (actions: PdpAction[]) => void,
  setPdpReviews: (reviews: PdpReview[]) => void,
  setPdpReviewSummary: (summary: PdpReviewSummary | null) => void,
) {
  const [body, summaryBody] = (await Promise.all([
    getJson("/api/v1/portfolios/demo/pdp"),
    getJson("/api/v1/portfolios/demo/pdp/review-summary"),
  ])) as [
    {
      items?: PdpItem[];
      curriculumMappings?: PdpCurriculumMapping[];
      actions?: PdpAction[];
      reviews?: PdpReview[];
    },
    { summary?: PdpReviewSummary },
  ];
  setPdpItems(body.items ?? []);
  setPdpCurriculumMappings(body.curriculumMappings ?? []);
  setPdpActions(body.actions ?? []);
  setPdpReviews(body.reviews ?? []);
  setPdpReviewSummary(summaryBody.summary ?? null);
}

async function refreshProgrammeDashboardSnapshots(
  setProgrammeDashboardSnapshots: (
    snapshots: ProgrammeDashboardSnapshotView[],
  ) => void,
) {
  const body = (await getJson(
    "/api/v1/programmes/demo/dashboard-snapshots",
  )) as {
    snapshots?: ProgrammeDashboardSnapshotView[];
  };
  setProgrammeDashboardSnapshots(body.snapshots ?? []);
}

async function refreshOrganisationDashboardSnapshots(
  setOrganisationDashboardSnapshots: (
    snapshots: OrganisationDashboardSnapshotView[],
  ) => void,
) {
  const body = (await getJson(
    "/api/v1/organisations/demo/dashboard-snapshots",
  )) as {
    snapshots?: OrganisationDashboardSnapshotView[];
  };
  setOrganisationDashboardSnapshots(body.snapshots ?? []);
}

async function refreshAssessments(
  setAssessmentRequests: (requests: AssessmentRequestView[]) => void,
) {
  const body = (await getJson(
    "/api/v1/portfolios/demo/assessment-requests",
  )) as {
    requests?: AssessmentRequestView[];
  };
  const requests = body.requests ?? [];
  setAssessmentRequests(requests);
  return requests;
}

async function refreshMsfReports(
  setMsfReports: (reports: MsfReportView[]) => void,
) {
  const body = (await getJson("/api/v1/portfolios/demo/msf/reports")) as {
    reports?: MsfReportView[];
  };
  setMsfReports(body.reports ?? []);
}

async function refreshPatientFeedbackReports(
  setPatientFeedbackReports: (reports: MsfReportView[]) => void,
) {
  const body = (await getJson(
    "/api/v1/portfolios/demo/patient-feedback/reports",
  )) as {
    reports?: MsfReportView[];
  };
  setPatientFeedbackReports(body.reports ?? []);
}

async function refreshArcpOutcomes(
  setArcpOutcomes: (outcomes: ArcpOutcomeView[]) => void,
) {
  const body = (await getJson("/api/v1/portfolios/demo/arcp/outcomes")) as {
    outcomes?: ArcpOutcomeView[];
  };
  setArcpOutcomes(body.outcomes ?? []);
}

async function refreshArcpEvents(
  setArcpEvents: (events: ArcpEventView[]) => void,
) {
  const body = (await getJson("/api/v1/arcp/events")) as {
    events?: ArcpEventView[];
  };
  setArcpEvents(body.events ?? []);
}

async function refreshArcpReviewerAssignments(
  setArcpReviewerAssignments: (
    assignments: ArcpReviewerAssignmentView[],
  ) => void,
) {
  const body = (await getJson("/api/v1/arcp/reviewer-assignments")) as {
    assignments?: ArcpReviewerAssignmentView[];
  };
  setArcpReviewerAssignments(body.assignments ?? []);
}

async function refreshActivities(setActivities: (items: Activity[]) => void) {
  const body = (await getJson("/api/v1/portfolios/demo/activities")) as {
    activities?: Activity[];
  };
  setActivities(body.activities ?? []);
}

async function refreshPortfolioSettings(
  setPortfolioSettings: (settings: PortfolioSettings | null) => void,
) {
  const body = (await getJson("/api/v1/portfolios/demo/settings")) as {
    settings?: PortfolioSettings;
  };
  setPortfolioSettings(body.settings ?? null);
}

async function refreshPortfolioTypes(
  setPortfolioTypes: (items: PortfolioType[]) => void,
  setPortfolioTypeVersions: (items: PortfolioTypeVersion[]) => void,
) {
  const body = (await getJson("/api/v1/portfolio-types")) as {
    portfolioTypes?: PortfolioType[];
    portfolioTypeVersions?: PortfolioTypeVersion[];
  };
  setPortfolioTypes(body.portfolioTypes ?? []);
  setPortfolioTypeVersions(body.portfolioTypeVersions ?? []);
}

async function refreshActivityTemplates(
  setActivityTemplates: (items: ActivityTemplate[]) => void,
  setActivityTemplateVersions: (items: ActivityTemplateVersion[]) => void,
  setActivityTemplateVisibilityRules: (
    items: ActivityTemplateVisibilityRule[],
  ) => void,
) {
  const body = (await getJson("/api/v1/activity-templates")) as {
    activityTemplates?: ActivityTemplate[];
    activityTemplateVersions?: ActivityTemplateVersion[];
    activityTemplateVisibilityRules?: ActivityTemplateVisibilityRule[];
  };
  setActivityTemplates(body.activityTemplates ?? []);
  setActivityTemplateVersions(body.activityTemplateVersions ?? []);
  setActivityTemplateVisibilityRules(body.activityTemplateVisibilityRules ?? []);
}

async function refreshCareerEntries(
  setCareerEntries: (items: CareerEntry[]) => void,
) {
  const body = (await getJson(
    "/api/v1/portfolios/demo/career-history",
  )) as {
    careerEntries?: CareerEntry[];
  };
  setCareerEntries(body.careerEntries ?? []);
}

async function refreshFolderReviewSetup(
  setTrainingStages: (items: TrainingStage[]) => void,
  setPortfolioFolders: (items: PortfolioFolder[]) => void,
  setReviewPeriods: (items: ReviewPeriod[]) => void,
) {
  const body = (await getJson(
    "/api/v1/portfolios/demo/folder-review-setup",
  )) as {
    trainingStages?: TrainingStage[];
    portfolioFolders?: PortfolioFolder[];
    reviewPeriods?: ReviewPeriod[];
  };
  setTrainingStages(body.trainingStages ?? []);
  setPortfolioFolders(body.portfolioFolders ?? []);
  setReviewPeriods(body.reviewPeriods ?? []);
}

async function refreshProvenanceRecords(
  setProvenanceRecords: (items: ProvenanceRecordView[]) => void,
) {
  const body = (await getJson("/api/v1/portfolios/demo/provenance")) as {
    records?: ProvenanceRecordView[];
  };
  setProvenanceRecords(body.records ?? []);
}

async function refreshCaseLogSafetyChecks(
  setCaseLogSafetyChecks: (checks: CaseLogSafetyCheck[]) => void,
) {
  const body = (await getJson(
    "/api/v1/portfolios/demo/case-log-safety-checks",
  )) as { checks?: CaseLogSafetyCheck[] };
  setCaseLogSafetyChecks(body.checks ?? []);
}

async function fetchActivityComments(activities: readonly Activity[]) {
  const commentGroups = await Promise.all(
    activities.map(async (activity) => {
      const body = (await getJson(
        `/api/v1/portfolios/demo/activities/${activity.id}/comments`,
      )) as { comments?: ActivityComment[] };
      return body.comments ?? [];
    }),
  );

  return commentGroups.flat();
}

async function fetchActivityRevisions(activities: readonly Activity[]) {
  const revisionGroups = await Promise.all(
    activities.map(async (activity) => {
      const body = (await getJson(
        `/api/v1/portfolios/demo/activities/${activity.id}/revisions`,
      )) as { revisions?: ActivityRevision[] };
      return body.revisions ?? [];
    }),
  );

  return revisionGroups.flat();
}

async function fetchActivityCurriculumMappings(activities: readonly Activity[]) {
  const mappingGroups = await Promise.all(
    activities.map(async (activity) => {
      const body = (await getJson(
        `/api/v1/portfolios/demo/activities/${activity.id}/curriculum-mappings`,
      )) as { mappings?: ActivityCurriculumMapping[] };
      return body.mappings ?? [];
    }),
  );

  return mappingGroups.flat();
}

async function fetchFormCurriculumMappings(
  requests: readonly AssessmentRequestView[],
) {
  const formSubmissionIds = requests
    .map((request) => request.submittedFormSubmissionId)
    .filter((id): id is string => Boolean(id));
  const mappingGroups = await Promise.all(
    formSubmissionIds.map(async (formSubmissionId) => {
      const body = (await getJson(
        `/api/v1/portfolios/demo/form-submissions/${formSubmissionId}/curriculum-mappings`,
      )) as { mappings?: FormCurriculumMappingView[] };
      return body.mappings ?? [];
    }),
  );

  return mappingGroups.flat();
}

async function fetchActivityFlags(activities: readonly Activity[]) {
  const flagGroups = await Promise.all(
    activities.map(async (activity) => {
      const body = (await getJson(
        `/api/v1/portfolios/demo/activities/${activity.id}/flags`,
      )) as { flags?: ActivityFlag[] };
      return body.flags ?? [];
    }),
  );

  return flagGroups.flat();
}

async function fetchActivityLinks(activities: readonly Activity[]) {
  const linkGroups = await Promise.all(
    activities.map(async (activity) => {
      const body = (await getJson(
        `/api/v1/portfolios/demo/activities/${activity.id}/links`,
      )) as { links?: ActivityLink[] };
      return body.links ?? [];
    }),
  );
  const links = linkGroups.flat();

  return links.filter(
    (link, index) =>
      links.findIndex((current) => current.id === link.id) === index,
  );
}

async function fetchActivityAttachments(activities: readonly Activity[]) {
  const attachmentGroups = await Promise.all(
    activities.map(async (activity) => {
      const body = (await getJson(
        `/api/v1/portfolios/demo/activities/${activity.id}/attachments`,
      )) as { attachments?: ActivityAttachment[] };
      return body.attachments ?? [];
    }),
  );

  return attachmentGroups.flat();
}

async function refreshArcpAccessWindows(
  setArcpAccessWindows: (windows: ArcpAccessWindowView[]) => void,
) {
  const body = (await getJson("/api/v1/arcp/access-windows")) as {
    windows?: ArcpAccessWindowView[];
  };
  setArcpAccessWindows(body.windows ?? []);
}

async function refreshArcpPreparationChecks(
  setArcpPreparationChecks: (checks: ArcpPreparationCheckView[]) => void,
) {
  const body = (await getJson("/api/v1/arcp/preparation-checks")) as {
    checks?: ArcpPreparationCheckView[];
  };
  setArcpPreparationChecks(body.checks ?? []);
}

async function refreshArcpOutcomeForm(
  setArcpOutcomeForm: (outcomeForm: ArcpOutcomeFormView | null) => void,
) {
  const body = (await getJson("/api/v1/arcp/outcome-form")) as {
    outcomeForm?: ArcpOutcomeFormView | null;
  };
  setArcpOutcomeForm(body.outcomeForm ?? null);
}

async function refreshArcpEvidencePackage(
  setArcpEvidencePackage: (
    evidencePackage: ArcpEvidencePackageView | null,
  ) => void,
) {
  const body = (await getJson("/api/v1/arcp/evidence-package")) as {
    package?: ArcpEvidencePackageView | null;
  };
  setArcpEvidencePackage(body.package ?? null);
}

async function refreshArcpReviewerNotes(
  setArcpReviewerNotes: (notes: ArcpReviewerNoteView[]) => void,
) {
  const body = (await getJson("/api/v1/arcp/reviewer-notes")) as {
    notes?: ArcpReviewerNoteView[];
  };
  setArcpReviewerNotes(body.notes ?? []);
}

async function refreshArcpAppeals(
  setArcpAppeals: (appeals: ArcpAppealView[]) => void,
) {
  const body = (await getJson("/api/v1/arcp/appeals")) as {
    appeals?: ArcpAppealView[];
  };
  setArcpAppeals(body.appeals ?? []);
}

async function refreshArcpActionItems(
  setArcpActionItems: (actionItems: ArcpActionItemView[]) => void,
) {
  const body = (await getJson("/api/v1/arcp/action-items")) as {
    actionItems?: ArcpActionItemView[];
  };
  setArcpActionItems(body.actionItems ?? []);
}

async function refreshArcpProfilePrompts(
  setArcpProfilePrompts: (prompts: ArcpActionItemView[]) => void,
) {
  const body = (await getJson("/api/v1/arcp/profile-prompts")) as {
    prompts?: ArcpActionItemView[];
  };
  setArcpProfilePrompts(body.prompts ?? []);
}

async function refreshNotifications(
  setNotifications: (notifications: NotificationView[]) => void,
) {
  const body = (await getJson("/api/v1/notifications")) as {
    notifications?: NotificationView[];
  };
  setNotifications(body.notifications ?? []);
}

async function refreshAdminNotifications(
  setAdminNotifications: (notifications: NotificationView[]) => void,
) {
  const body = (await getJson("/api/v1/admin/notifications")) as {
    notifications?: NotificationView[];
  };
  setAdminNotifications(body.notifications ?? []);
}

async function refreshNotificationTemplates(
  setNotificationTemplates: (templates: NotificationTemplateView[]) => void,
) {
  const body = (await getJson("/api/v1/notification-templates")) as {
    templates?: NotificationTemplateView[];
  };
  setNotificationTemplates(body.templates ?? []);
}

async function refreshTasks(setTasks: (tasks: TaskView[]) => void) {
  const body = (await getJson("/api/v1/tasks")) as {
    tasks?: TaskView[];
  };
  setTasks(body.tasks ?? []);
}

async function refreshWorkflow(
  setWorkflowEvents: (events: WorkflowEventView[]) => void,
  setWorkflowRules: (rules: WorkflowRuleView[]) => void,
) {
  const [eventsBody, rulesBody] = (await Promise.all([
    getJson("/api/v1/workflow/events"),
    getJson("/api/v1/workflow/rules"),
  ])) as [{ events?: WorkflowEventView[] }, { rules?: WorkflowRuleView[] }];
  setWorkflowEvents(eventsBody.events ?? []);
  setWorkflowRules(rulesBody.rules ?? []);
}

async function refreshNotificationPreferences(
  setNotificationPreferences: (
    preferences: NotificationPreferenceView[],
  ) => void,
) {
  const body = (await getJson("/api/v1/notification-preferences")) as {
    preferences?: NotificationPreferenceView[];
  };
  setNotificationPreferences(body.preferences ?? []);
}

async function refreshAdminNotificationPreferences(
  setAdminNotificationPreferences: (
    preferences: NotificationPreferenceView[],
  ) => void,
) {
  const body = (await getJson("/api/v1/admin/notification-preferences")) as {
    preferences?: NotificationPreferenceView[];
  };
  setAdminNotificationPreferences(body.preferences ?? []);
}

async function refreshSupervision(
  setReviewRequests: (requests: ReviewRequestView[]) => void,
  setSupervisorReports: (reports: SupervisorReportView[]) => void,
  setSupervisorRelationships: (
    relationships: SupervisorRelationshipView[],
  ) => void,
  setSupervisorRelationshipEvents: (
    events: SupervisorRelationshipEventView[],
  ) => void,
) {
  const body = (await getJson("/api/v1/portfolios/demo/supervision")) as {
    reviewRequests?: ReviewRequestView[];
    reports?: SupervisorReportView[];
    supervisorRelationships?: SupervisorRelationshipView[];
    supervisorRelationshipEvents?: SupervisorRelationshipEventView[];
  };
  setReviewRequests(body.reviewRequests ?? []);
  setSupervisorReports(body.reports ?? []);
  setSupervisorRelationships(body.supervisorRelationships ?? []);
  setSupervisorRelationshipEvents(body.supervisorRelationshipEvents ?? []);
}

async function refreshExports(
  setExportJobs: (jobs: ExportJobView[]) => void,
  setExportAuditEvents: (events: ExportAuditEventView[]) => void,
) {
  const body = (await getJson("/api/v1/exports")) as {
    jobs?: ExportJobView[];
    auditEvents?: ExportAuditEventView[];
  };
  setExportJobs(body.jobs ?? []);
  setExportAuditEvents(body.auditEvents ?? []);
}

async function refreshHospitalTransfers(
  setImportedCases: (items: ImportedCaseView[]) => void,
  setMcpInvocations: (items: McpInvocationView[]) => void,
  setDataSharingAgreements: (items: DataSharingAgreementView[]) => void,
  setExternalIdentityLinks: (items: ExternalIdentityLinkView[]) => void,
  setIntegrationServiceAccounts: (
    items: IntegrationServiceAccountView[],
  ) => void,
  setIntegrationSyncRuns: (items: IntegrationSyncRunView[]) => void,
  setLmsAttendanceImports: (items: LmsAttendanceImportView[]) => void,
  setHrPlacementImports: (items: HrPlacementImportView[]) => void,
  setIntegrationConnections?: (items: IntegrationConnectionView[]) => void,
  setSmartLaunchSessions?: (items: SmartLaunchSessionView[]) => void,
  setSourceResourceReferences?: (items: SourceResourceReferenceView[]) => void,
) {
  const body = (await getJson("/api/v1/hospital/case-transfers")) as {
    importedCases?: ImportedCaseView[];
    mcpInvocations?: McpInvocationView[];
    integrationConnections?: IntegrationConnectionView[];
    dataSharingAgreements?: DataSharingAgreementView[];
    externalIdentityLinks?: ExternalIdentityLinkView[];
    serviceAccounts?: IntegrationServiceAccountView[];
    syncRuns?: IntegrationSyncRunView[];
    smartLaunchSessions?: SmartLaunchSessionView[];
    sourceResourceReferences?: SourceResourceReferenceView[];
    lmsAttendanceImports?: LmsAttendanceImportView[];
    hrPlacementImports?: HrPlacementImportView[];
  };
  setImportedCases(body.importedCases ?? []);
  setMcpInvocations(body.mcpInvocations ?? []);
  setIntegrationConnections?.(body.integrationConnections ?? []);
  setDataSharingAgreements(body.dataSharingAgreements ?? []);
  setExternalIdentityLinks(body.externalIdentityLinks ?? []);
  setIntegrationServiceAccounts(body.serviceAccounts ?? []);
  setIntegrationSyncRuns(body.syncRuns ?? []);
  setSmartLaunchSessions?.(body.smartLaunchSessions ?? []);
  setSourceResourceReferences?.(body.sourceResourceReferences ?? []);
  setLmsAttendanceImports(body.lmsAttendanceImports ?? []);
  setHrPlacementImports(body.hrPlacementImports ?? []);
}

async function refreshMcpManagement(
  setMcpClients: (items: McpClientView[]) => void,
  setMcpToolDefinitions: (items: McpToolDefinitionView[]) => void,
  setMcpToolPermissions: (items: McpToolPermissionView[]) => void,
) {
  const body = (await getJson("/api/v1/mcp/management")) as {
    clients?: McpClientView[];
    tools?: McpToolDefinitionView[];
    permissions?: McpToolPermissionView[];
  };
  setMcpClients(body.clients ?? []);
  setMcpToolDefinitions(body.tools ?? []);
  setMcpToolPermissions(body.permissions ?? []);
}

async function refreshIdentityGovernance(
  setIdentityGovernance: (state: IdentityGovernanceView) => void,
  setIdentityPermissionAudit?: (state: IdentityPermissionAuditReportView) => void,
) {
  const [governance, permissionAudit] = (await Promise.all([
    getJson("/api/v1/identity/governance"),
    getJson("/api/v1/identity/permission-audit"),
  ])) as [IdentityGovernanceView, IdentityPermissionAuditReportView];
  setIdentityGovernance(governance);
  setIdentityPermissionAudit?.(permissionAudit);
}

async function refreshOrganisationGovernance(
  setOrganisationGovernance: (state: OrganisationGovernanceView) => void,
) {
  setOrganisationGovernance(
    (await getJson("/api/v1/organisations/governance")) as OrganisationGovernanceView,
  );
}

async function refreshIntegrationGovernanceAudit() {
  return (await getJson(
    "/api/v1/integrations/governance-audit",
  )) as IntegrationGovernanceAuditView;
}

async function refreshAiGovernance(
  setAiSuggestions: (items: AiSuggestionView[]) => void,
  setAiJobs: (items: AiJobView[]) => void,
  setAiModelRuns: (items: AiModelRunView[]) => void,
  setAiUsageLedger: (items: AiUsageLedgerView[]) => void,
  setAiEvidenceSummaries: (items: AiEvidenceSummaryView[]) => void,
  setAiRedactionFindings: (items: AiRedactionFindingView[]) => void,
  setAiAuditEvents: (items: AiAuditEventView[]) => void,
) {
  const body = (await getJson("/api/v1/ai/governance")) as {
    suggestions?: AiSuggestionView[];
    jobs?: AiJobView[];
    modelRuns?: AiModelRunView[];
    usageLedger?: AiUsageLedgerView[];
    evidenceSummaries?: AiEvidenceSummaryView[];
    redactionFindings?: AiRedactionFindingView[];
    auditEvents?: AiAuditEventView[];
  };
  setAiSuggestions(body.suggestions ?? []);
  setAiJobs(body.jobs ?? []);
  setAiModelRuns(body.modelRuns ?? []);
  setAiUsageLedger(body.usageLedger ?? []);
  setAiEvidenceSummaries(body.evidenceSummaries ?? []);
  setAiRedactionFindings(body.redactionFindings ?? []);
  setAiAuditEvents(body.auditEvents ?? []);
}

async function refreshCompliancePassport(
  setCompliancePassport: (passport: CompliancePassportView | null) => void,
) {
  const body = (await getJson(
    "/api/v1/portfolios/demo/compliance-passport",
  )) as {
    passport?: CompliancePassportView;
  };
  setCompliancePassport(body.passport ?? null);
}

async function refreshArcpReadiness(
  setArcpReadiness: (readiness: ArcpReadinessView | null) => void,
) {
  const body = (await getJson("/api/v1/arcp/readiness")) as {
    readiness?: ArcpReadinessView;
  };
  setArcpReadiness(body.readiness ?? null);
}

async function refreshImportAdminState(
  setImportAdminState: (state: ImportAdminStateView | null) => void,
) {
  setImportAdminState(
    (await getJson("/api/v1/imports")) as ImportAdminStateView,
  );
}

async function refreshArchiveJobs(
  setArchiveJobs: (jobs: ArchiveJobView[]) => void,
) {
  const body = (await getJson("/api/v1/archive-jobs")) as {
    jobs?: ArchiveJobView[];
  };
  setArchiveJobs(body.jobs ?? []);
}

async function refreshExamAdminState(
  setExamAdminState: (state: ExamAdminStateView | null) => void,
) {
  setExamAdminState((await getJson("/api/v1/exams")) as ExamAdminStateView);
}

async function refreshMandatoryEvidenceAdminState(
  setMandatoryEvidenceState: (
    state: MandatoryEvidenceAdminStateView | null,
  ) => void,
) {
  setMandatoryEvidenceState(
    (await getJson(
      "/api/v1/mandatory-evidence",
    )) as MandatoryEvidenceAdminStateView,
  );
}

async function refreshTrainingTimeState(
  setTrainingTimeState: (state: TrainingTimeStateView | null) => void,
) {
  setTrainingTimeState(
    (await getJson("/api/v1/training-time")) as TrainingTimeStateView,
  );
}

function uniqueSortedValues(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((left, right) =>
    left.localeCompare(right),
  );
}

function defaultActivityContextDetail(activityType: ActivityTypeOptionValue) {
  switch (activityType) {
    case "reflection":
      return "Supervision feedback";
    case "case_log":
      return "Outpatient clinic";
    case "certificate":
      return "Verified provider";
    case "supervision_note":
      return "Educational supervisor";
    case "qip":
      return "Quality improvement project";
    case "teaching_attendance":
      return "Department teaching";
    case "imported_hospital_case":
      return "Hospital integration";
  }
}

function matchesTimelineFilters(activity: Activity, filters: TimelineFilters) {
  if (filters.activityType && activity.activityType !== filters.activityType) {
    return false;
  }
  if (filters.visibility && activity.visibility !== filters.visibility) {
    return false;
  }
  if (filters.status && activity.submissionStatus !== filters.status) {
    return false;
  }
  if (
    filters.curriculumNodeId &&
    !activity.curriculumNodeIds.includes(filters.curriculumNodeId)
  ) {
    return false;
  }
  if (filters.search.trim()) {
    const query = filters.search.trim().toLowerCase();
    const searchable = [
      activity.title,
      activity.summary ?? "",
      activity.activityType,
      ...activity.tagIds,
      ...activity.fileIds,
      ...activity.curriculumNodeIds,
      bodyText(activity.body, "folder"),
      bodyText(activity.body, "folderId"),
      bodyText(activity.body, "folderName"),
    ]
      .join(" ")
      .toLowerCase();

    if (!searchable.includes(query)) return false;
  }

  const activityDate = activityTimelineDate(activity);
  if (filters.dateFrom && activityDate && activityDate < filters.dateFrom) {
    return false;
  }
  if (filters.dateTo && activityDate && activityDate > filters.dateTo) {
    return false;
  }

  return true;
}

function activityTimelineDate(activity: Activity) {
  for (const key of [
    "activityDate",
    "caseDate",
    "encounterDate",
    "reflectionDate",
    "certificateDate",
    "sessionDate",
    "qipDate",
    "teachingDate",
    "importedAt",
    "occurredOn",
    "completedOn",
    "date",
  ]) {
    const value = bodyText(activity.body, key);
    if (value && !Number.isNaN(Date.parse(value))) return value.slice(0, 10);
  }

  return undefined;
}

function bodyText(body: Record<string, unknown>, key: string) {
  const value = body[key];
  return typeof value === "string" ? value : "";
}

async function getJson(path: string) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`GET ${path} failed with ${response.status}`);
  }

  return response.json();
}

function roleQueue(role: RoleKey, state: RuntimeState) {
  switch (role) {
    case "supervisor":
      return [
        { label: "WPBAs", value: state.assessmentRequests },
        { label: "Review requests", value: state.reviewRequests },
        { label: "Submitted ESRs", value: state.supervisorReports },
      ];
    case "reviewer":
      return [
        { label: "ARCP outcomes", value: state.arcpEvents },
        { label: "Portfolio evidence", value: state.activities },
      ];
    case "admin":
      return [
        { label: "MSF reports", value: state.msfReports },
        { label: "AI suggestions", value: state.aiSuggestions },
        { label: "Export jobs", value: state.exportJobs },
      ];
    case "hospital":
      return [
        { label: "Imported cases", value: state.importedCases },
        { label: "MCP approvals", value: state.mcpInvocations },
      ];
  }
}

async function requestJson(
  path: string,
  method: "POST" | "PATCH",
  body?: unknown,
) {
  const response = await fetch(path, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`${method} ${path} failed with ${response.status}`);
  }

  return response.json();
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
