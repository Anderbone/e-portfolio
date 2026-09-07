import type { AiSuggestion } from "@eportfolio/feature/ai-assist/types";
import type {
  ArcpAccessWindow,
  ArcpActionItem,
  ArcpAppeal,
  ArcpEvent,
  ArcpEvidencePackage,
  ArcpOutcome,
  ArcpPanel,
  ArcpPanelMember,
  ArcpPreparationCheck,
  ArcpReleaseEvent,
  ArcpReviewerAssignment,
  ArcpReviewerNote,
  ArcpSignoff,
} from "@eportfolio/feature/arcp/types";
import type {
  AssessmentCaseLink,
  AssessmentReminder,
  AssessmentRequest,
  AssessmentRequestEvent,
  FormCurriculumMapping,
  FormSignature,
  FormSubmission,
  FormSubmissionRevision,
} from "@eportfolio/feature/assessment/types";
import type {
  ArchiveJob,
  DataRetentionPolicy,
  ExamDiet,
  ExamResultRecord,
  ExamType,
  CertificationRecord,
  ExportAuditEvent,
  ExportJob,
  ImportBatch,
  ImportMappingTemplate,
  ImportRow,
  MandatoryEvidenceItem,
  TrainingTimeRecord,
} from "@eportfolio/feature/compliance/types";
import type {
  RequirementProgressSnapshot,
  RequirementRule,
  RequirementSet,
} from "@eportfolio/feature/curriculum/types";
import type {
  Activity,
  ActivityAttachment,
  ActivityComment,
  ActivityCurriculumMapping,
  ActivityFlag,
  ActivityLink,
  ActivityRevision,
  CaseLogSafetyCheck,
  CareerEntry,
  ActivityTag,
  ActivityTagAssignment,
  ActivityTemplate,
  ActivityTemplateVersion,
  ActivityTemplateVisibilityRule,
  CoverageSnapshotRecord,
  PdpAction,
  PdpCurriculumMapping,
  PdpEvidenceLink,
  PdpItem,
  PdpReview,
  Portfolio,
  PortfolioFolder,
  PortfolioSettings,
  PortfolioType,
  PortfolioTypeVersion,
  ReviewPeriod,
  TrainingStage,
} from "@eportfolio/feature/evidence/types";
import type {
  CaseTransferRequest,
  DataSharingAgreement,
  ExternalIdentityLink,
  HrPlacementImport,
  ImportedCaseEvidence,
  IntegrationConnection,
  IntegrationServiceAccount,
  IntegrationSyncRun,
  McpClient,
  LmsAttendanceImport,
  McpInvocation,
  McpToolDefinition,
  McpToolPermission,
  SmartLaunchSession,
  SourceResourceReference,
  WebhookEvent,
} from "@eportfolio/feature/integration/types";
import type {
  AccessGrant,
  AccessGrantEvent,
  Cohort,
  CohortMembership,
  Delegation,
  PermissionDefinition,
  ProfessionalRegistration,
  Programme,
  RoleBinding,
  RoleDefinition,
  RolePermissionDefault,
  SupportAccessSession,
  UserIdentifier,
  UserProfile,
} from "@eportfolio/feature/identity/types";
import type {
  MsfCycle,
  MsfRaterNomination,
  MsfReleaseEvent,
  MsfReport,
  MsfResponse,
} from "@eportfolio/feature/msf/types";
import type {
  ReviewRequest,
  ReviewRequestEvent,
  SupervisionAction,
  SupervisionMeeting,
  SupervisionMeetingAttendee,
  SupervisorRelationship,
  SupervisorRelationshipEvent,
  SupervisorReport,
} from "@eportfolio/feature/supervision/types";
import type {
  Notification,
  NotificationPreference,
  NotificationTemplate,
  SecurityEvent,
  WorkflowEvent,
  WorkflowRule,
  WorkflowTask,
} from "@eportfolio/feature/platform/types";
import type {
  Department,
  Organisation,
  OrganisationEdge,
  OrganisationMembership,
  OrganisationPlacement,
  PlacementOpportunity,
  TrainingSite,
} from "@eportfolio/feature/organisation/types";
import type { RuntimeFileContent } from "@eportfolio/feature/shared/storage";
import type {
  OrganisationDashboardSnapshot,
  PortfolioDashboardSnapshot,
  ProgrammeDashboardSnapshot,
} from "@eportfolio/feature/reporting/types";

const runtimePortfolioTypeId = "10000000-0000-0000-0000-000000000135";
const runtimePortfolioTypeVersionId = "10000000-0000-0000-0000-000000000136";
const runtimeCaseLogTemplateId = "10000000-0000-0000-0000-000000000137";
const runtimeCaseLogTemplateVersionId = "10000000-0000-0000-0000-000000000138";
const runtimeRequirementSetId = "10000000-0000-0000-0000-000000000190";
const runtimeProgrammeVersionId = "10000000-0000-0000-0000-000000000191";
const runtimeCurriculumVersionId = "10000000-0000-0000-0000-000000000192";

const portfolio: Portfolio = {
  id: "10000000-0000-0000-0000-000000000005",
  tenantId: "10000000-0000-0000-0000-000000000001",
  portfolioTypeId: runtimePortfolioTypeId,
  portfolioTypeVersionId: runtimePortfolioTypeVersionId,
  ownerUserId: "trainee_1",
  programmeId: "10000000-0000-0000-0000-000000000004",
  title: "CT1 Psychiatry Portfolio",
  trainingStartDate: "2026-08-05",
  expectedCompletionDate: "2029-08-03",
  status: "active",
  visibility: "private",
  currentTrainingLevel: "CT1",
  currentCurriculumVersionId: runtimeCurriculumVersionId,
};

const runtimeRequirementSets: RequirementSet[] = [
  {
    id: runtimeRequirementSetId,
    tenantId: portfolio.tenantId,
    programmeVersionId: runtimeProgrammeVersionId,
    curriculumVersionId: runtimeCurriculumVersionId,
    name: "CT1 annual review requirements",
    appliesToLevel: "CT1",
    reviewPeriodType: "annual",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeRequirementRules: RequirementRule[] = [
  {
    id: "10000000-0000-0000-0000-000000000193",
    requirementSetId: runtimeRequirementSetId,
    ruleKey: "case_log_hlo1",
    title: "Case log mapped to HLO1",
    ruleType: "min_count",
    evidenceType: "case_log",
    curriculumNodeId: "hlo1",
    minimumCount: 1,
    severity: "blocking",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
  {
    id: "10000000-0000-0000-0000-000000000194",
    requirementSetId: runtimeRequirementSetId,
    ruleKey: "submitted_wpba",
    title: "Submitted WPBA evidence",
    ruleType: "min_count",
    evidenceType: "wpba",
    minimumCount: 1,
    severity: "blocking",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const demoOrganisationId = "10000000-0000-0000-0000-000000000003";
const runtimeSchoolOrganisationId = "10000000-0000-0000-0000-000000000002";
const runtimeHospitalOrganisationId = "10000000-0000-0000-0000-000000000127";
const runtimeHospitalTrainingSiteId = "10000000-0000-0000-0000-00000000012c";
const runtimeGeneralAdultDepartmentId = "10000000-0000-0000-0000-00000000012d";
const runtimeGeneralAdultPlacementId = "10000000-0000-0000-0000-00000000012e";

const runtimeOrganisations: Organisation[] = [
  {
    id: runtimeSchoolOrganisationId,
    tenantId: portfolio.tenantId,
    name: "Demo School",
    slug: "demo-school",
    organisationType: "school",
    countryCode: "GB",
    address: { city: "London" },
    contactEmail: "school@example.com",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
  {
    id: runtimeHospitalOrganisationId,
    tenantId: portfolio.tenantId,
    parentOrganisationId: runtimeSchoolOrganisationId,
    name: "Demo Training Hospital",
    slug: "demo-training-hospital",
    organisationType: "hospital",
    externalCode: "DTH",
    countryCode: "GB",
    address: { city: "London" },
    contactEmail: "hospital@example.com",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeOrganisationEdges: OrganisationEdge[] = [
  {
    id: "10000000-0000-0000-0000-000000000128",
    tenantId: portfolio.tenantId,
    parentOrganisationId: runtimeSchoolOrganisationId,
    childOrganisationId: runtimeHospitalOrganisationId,
    relationshipType: "hosts_training",
    startsAt: "2026-01-01T00:00:00.000Z",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeOrganisationMemberships: OrganisationMembership[] = [
  {
    id: "10000000-0000-0000-0000-000000000129",
    tenantId: portfolio.tenantId,
    organisationId: runtimeSchoolOrganisationId,
    userId: "admin_1",
    membershipType: "admin",
    jobTitle: "Programme administrator",
    startsAt: "2026-01-01T00:00:00.000Z",
    sourceType: "manual",
    sourceReference: "ORG-ADMIN-1",
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-00000000012a",
    tenantId: portfolio.tenantId,
    organisationId: runtimeHospitalOrganisationId,
    userId: "supervisor_1",
    membershipType: "supervisor",
    jobTitle: "Educational supervisor",
    startsAt: "2026-01-01T00:00:00.000Z",
    sourceType: "hr",
    sourceReference: "HR-SUP-1",
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-00000000012b",
    tenantId: portfolio.tenantId,
    organisationId: runtimeSchoolOrganisationId,
    userId: "trainee_1",
    membershipType: "trainee",
    startsAt: "2026-08-01T09:00:00.000Z",
    sourceType: "programme",
    sourceReference: "CT1-2026",
    status: "active",
    metadata: {},
  },
];

const runtimeTrainingSites: TrainingSite[] = [
  {
    id: runtimeHospitalTrainingSiteId,
    tenantId: portfolio.tenantId,
    organisationId: runtimeHospitalOrganisationId,
    name: "Demo Training Hospital Main Site",
    siteType: "hospital",
    address: { city: "London", line1: "Main hospital campus" },
    contactUserId: "supervisor_1",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeDepartments: Department[] = [
  {
    id: runtimeGeneralAdultDepartmentId,
    tenantId: portfolio.tenantId,
    organisationId: runtimeHospitalOrganisationId,
    trainingSiteId: runtimeHospitalTrainingSiteId,
    name: "General Adult Psychiatry",
    specialty: "Psychiatry",
    code: "GAP",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeOrganisationPlacements: OrganisationPlacement[] = [
  {
    id: runtimeGeneralAdultPlacementId,
    tenantId: portfolio.tenantId,
    portfolioId: portfolio.id,
    careerEntryId: "10000000-0000-0000-0000-000000000130",
    organisationId: runtimeHospitalOrganisationId,
    trainingSiteId: runtimeHospitalTrainingSiteId,
    departmentId: runtimeGeneralAdultDepartmentId,
    programmeId: portfolio.programmeId,
    placementTitle: "General adult psychiatry placement capacity",
    specialty: "General adult psychiatry",
    placementType: "hospital",
    startsOn: "2026-08-05",
    endsOn: "2027-02-03",
    ltftPercent: 100,
    supervisorUserId: "supervisor_1",
    educationalSupervisorUserId: "supervisor_1",
    status: "active",
    metadata: { source: "runtime_fixture", capacitySource: "admin_plan" },
  },
];

const runtimePlacementOpportunities: PlacementOpportunity[] = [
  {
    id: "10000000-0000-0000-0000-00000000012f",
    placementId: runtimeGeneralAdultPlacementId,
    opportunityType: "clinic",
    description: "Weekly supervised general adult outpatient clinic.",
    expectedExposureLevel: "regular",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeProgrammes: Programme[] = [
  {
    id: portfolio.programmeId ?? "10000000-0000-0000-0000-000000000004",
    tenantId: portfolio.tenantId,
    organisationId: demoOrganisationId,
    name: "Psychiatry Core Training",
    programmeType: "specialty_training",
    specialty: "Psychiatry",
    qualificationAwarded: "Certificate of Completion of Core Training",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeCohorts: Cohort[] = [
  {
    id: "10000000-0000-0000-0000-000000000125",
    tenantId: portfolio.tenantId,
    programmeId: portfolio.programmeId ?? runtimeProgrammes[0].id,
    name: "CT1 2026 intake",
    intakeDate: "2026-08-01T00:00:00.000Z",
    expectedCompletionDate: "2029-07-31T23:59:59.000Z",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeCohortMemberships: CohortMembership[] = [
  {
    id: "10000000-0000-0000-0000-000000000126",
    cohortId: runtimeCohorts[0].id,
    programmeId: runtimeCohorts[0].programmeId,
    userId: portfolio.ownerUserId,
    portfolioId: portfolio.id,
    joinedAt: "2026-08-01T09:00:00.000Z",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeUserProfiles: UserProfile[] = [
  {
    userId: "trainee_1",
    tenantId: portfolio.tenantId,
    fullName: "Dr Tara Trainee",
    preferredName: "Tara",
    displayName: "Dr Tara Trainee",
    primaryEmail: "trainee_1@example.com",
    timezone: "Europe/London",
    locale: "en-GB",
    status: "active",
    onboardingStatus: "complete",
    profileCompletedAt: "2026-01-01T09:00:00.000Z",
    metadata: { grade: "CT1" },
  },
  {
    userId: "supervisor_1",
    tenantId: portfolio.tenantId,
    fullName: "Dr Sam Supervisor",
    displayName: "Dr Sam Supervisor",
    primaryEmail: "supervisor_1@example.com",
    timezone: "Europe/London",
    locale: "en-GB",
    status: "active",
    onboardingStatus: "complete",
    profileCompletedAt: "2026-01-01T09:00:00.000Z",
    metadata: { supervisorRole: "educational_supervisor" },
  },
  {
    userId: "admin_1",
    tenantId: portfolio.tenantId,
    fullName: "Avery Admin",
    displayName: "Avery Admin",
    primaryEmail: "admin_1@example.com",
    timezone: "Europe/London",
    locale: "en-GB",
    status: "active",
    onboardingStatus: "complete",
    profileCompletedAt: "2026-01-01T09:00:00.000Z",
    metadata: { adminScope: "tenant" },
  },
  {
    userId: "reviewer_1",
    tenantId: portfolio.tenantId,
    fullName: "Riley Reviewer",
    displayName: "Riley Reviewer",
    primaryEmail: "reviewer_1@example.com",
    timezone: "Europe/London",
    locale: "en-GB",
    status: "active",
    onboardingStatus: "complete",
    profileCompletedAt: "2026-01-01T09:00:00.000Z",
    metadata: { panelRole: "arcp_reviewer" },
  },
  {
    userId: "assessor_1",
    tenantId: portfolio.tenantId,
    fullName: "Alex Assessor",
    displayName: "Alex Assessor",
    primaryEmail: "assessor_1@example.com",
    timezone: "Europe/London",
    locale: "en-GB",
    status: "active",
    onboardingStatus: "complete",
    profileCompletedAt: "2026-01-01T09:00:00.000Z",
    metadata: { assessorType: "internal" },
  },
  {
    userId: "hospital_1",
    tenantId: portfolio.tenantId,
    fullName: "Harper Hospital Admin",
    displayName: "Harper Hospital Admin",
    primaryEmail: "hospital_1@example.com",
    timezone: "Europe/London",
    locale: "en-GB",
    status: "active",
    onboardingStatus: "complete",
    profileCompletedAt: "2026-01-01T09:00:00.000Z",
    metadata: { organisation: "hospital" },
  },
  {
    userId: "support_1",
    tenantId: portfolio.tenantId,
    fullName: "Morgan Support",
    displayName: "Morgan Support",
    primaryEmail: "support_1@example.com",
    timezone: "Europe/London",
    locale: "en-GB",
    status: "active",
    onboardingStatus: "complete",
    profileCompletedAt: "2026-01-01T09:00:00.000Z",
    metadata: { supportTier: "second_line" },
  },
  {
    userId: "auditor_1",
    tenantId: portfolio.tenantId,
    fullName: "Quinn Auditor",
    displayName: "Quinn Auditor",
    primaryEmail: "auditor_1@example.com",
    timezone: "Europe/London",
    locale: "en-GB",
    status: "active",
    onboardingStatus: "complete",
    profileCompletedAt: "2026-01-01T09:00:00.000Z",
    metadata: { auditScope: "tenant" },
  },
];

const runtimeUserIdentifiers: UserIdentifier[] = [
  {
    id: "10000000-0000-0000-0000-000000000071",
    userId: "trainee_1",
    identifierType: "gmc",
    identifierValue: "GMC-TRAINEE-1",
    issuingBody: "GMC",
    verifiedAt: "2026-01-01T09:00:00.000Z",
    verifiedByUserId: "admin_1",
    isPrimary: true,
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000072",
    userId: "supervisor_1",
    identifierType: "gmc",
    identifierValue: "GMC-SUPERVISOR-1",
    issuingBody: "GMC",
    verifiedAt: "2026-01-01T09:00:00.000Z",
    verifiedByUserId: "admin_1",
    isPrimary: true,
    status: "active",
    metadata: {},
  },
];

const runtimeProfessionalRegistrations: ProfessionalRegistration[] = [
  {
    id: "10000000-0000-0000-0000-000000000073",
    userId: "trainee_1",
    profession: "doctor",
    regulator: "GMC",
    registrationNumber: "GMC-TRAINEE-1",
    registrationStatus: "active",
    validFrom: "2026-01-01T00:00:00.000Z",
    specialty: "Psychiatry",
    grade: "CT1",
    verifiedAt: "2026-01-01T09:00:00.000Z",
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000074",
    userId: "supervisor_1",
    profession: "doctor",
    regulator: "GMC",
    registrationNumber: "GMC-SUPERVISOR-1",
    registrationStatus: "active",
    validFrom: "2026-01-01T00:00:00.000Z",
    specialty: "Psychiatry",
    grade: "Consultant",
    verifiedAt: "2026-01-01T09:00:00.000Z",
    status: "active",
    metadata: {},
  },
];

const runtimeRoleDefinitions: RoleDefinition[] = [
  {
    id: "10000000-0000-0000-0000-000000000081",
    tenantId: portfolio.tenantId,
    key: "portfolio_owner",
    name: "Portfolio owner",
    isSystemRole: true,
    isAssignableByAdmin: true,
    isAssignableByTrainee: false,
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000082",
    tenantId: portfolio.tenantId,
    key: "educational_supervisor",
    name: "Educational supervisor",
    isSystemRole: true,
    isAssignableByAdmin: true,
    isAssignableByTrainee: false,
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000083",
    tenantId: portfolio.tenantId,
    key: "tenant_admin",
    name: "Tenant administrator",
    isSystemRole: true,
    isAssignableByAdmin: true,
    isAssignableByTrainee: false,
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000084",
    tenantId: portfolio.tenantId,
    key: "arcp_reviewer",
    name: "ARCP reviewer",
    isSystemRole: true,
    isAssignableByAdmin: true,
    isAssignableByTrainee: false,
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000085",
    tenantId: portfolio.tenantId,
    key: "assessor",
    name: "Assessor",
    isSystemRole: true,
    isAssignableByAdmin: true,
    isAssignableByTrainee: false,
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000086",
    tenantId: portfolio.tenantId,
    key: "hospital_admin",
    name: "Hospital administrator",
    isSystemRole: true,
    isAssignableByAdmin: true,
    isAssignableByTrainee: false,
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000087",
    tenantId: portfolio.tenantId,
    key: "support_agent",
    name: "Support agent",
    isSystemRole: true,
    isAssignableByAdmin: true,
    isAssignableByTrainee: false,
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000088",
    tenantId: portfolio.tenantId,
    key: "auditor",
    name: "Auditor",
    isSystemRole: true,
    isAssignableByAdmin: true,
    isAssignableByTrainee: false,
    status: "active",
    metadata: {},
  },
];

const runtimePermissionDefinitions: PermissionDefinition[] = [
  {
    id: "10000000-0000-0000-0000-000000000091",
    key: "portfolio.read",
    resourceType: "portfolio",
    action: "read",
    riskLevel: "medium",
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000092",
    key: "activity.create",
    resourceType: "activity",
    action: "create",
    riskLevel: "low",
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000093",
    key: "arcp.sign",
    resourceType: "arcp_event",
    action: "sign",
    riskLevel: "high",
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000094",
    key: "export.audit",
    resourceType: "export_job",
    action: "audit",
    riskLevel: "restricted",
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000095",
    key: "support.read_only_session",
    resourceType: "support_access_session",
    action: "read",
    riskLevel: "high",
    status: "active",
    metadata: {},
  },
];

const runtimeRolePermissionDefaults: RolePermissionDefault[] = [
  {
    id: "10000000-0000-0000-0000-000000000101",
    roleDefinitionId: "10000000-0000-0000-0000-000000000081",
    permissionDefinitionId: "10000000-0000-0000-0000-000000000091",
    allowed: true,
    constraints: { ownPortfolioOnly: true },
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000102",
    roleDefinitionId: "10000000-0000-0000-0000-000000000082",
    permissionDefinitionId: "10000000-0000-0000-0000-000000000091",
    allowed: true,
    constraints: { assignedRelationshipRequired: true },
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000103",
    roleDefinitionId: "10000000-0000-0000-0000-000000000084",
    permissionDefinitionId: "10000000-0000-0000-0000-000000000093",
    allowed: true,
    constraints: { activeReviewWindowRequired: true },
    status: "active",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000104",
    roleDefinitionId: "10000000-0000-0000-0000-000000000088",
    permissionDefinitionId: "10000000-0000-0000-0000-000000000094",
    allowed: true,
    constraints: { readOnly: true },
    status: "active",
    metadata: {},
  },
];

const runtimeRoleBindings: RoleBinding[] = [
  {
    id: "10000000-0000-0000-0000-000000000111",
    userId: "trainee_1",
    roleDefinitionId: "10000000-0000-0000-0000-000000000081",
    roleKey: "portfolio_owner",
    scopeType: "portfolio",
    scopeId: portfolio.id,
    startsAt: "2026-01-01T00:00:00.000Z",
    status: "active",
    assignedByUserId: "admin_1",
    assignmentReason: "initial_portfolio_owner",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000112",
    userId: "supervisor_1",
    roleDefinitionId: "10000000-0000-0000-0000-000000000082",
    roleKey: "educational_supervisor",
    scopeType: "portfolio",
    scopeId: portfolio.id,
    startsAt: "2026-01-01T00:00:00.000Z",
    status: "active",
    assignedByUserId: "admin_1",
    assignmentReason: "initial_supervisor_relationship",
    metadata: {},
  },
  {
    id: "10000000-0000-0000-0000-000000000113",
    userId: "admin_1",
    roleDefinitionId: "10000000-0000-0000-0000-000000000083",
    roleKey: "tenant_admin",
    scopeType: "tenant",
    scopeId: portfolio.tenantId,
    startsAt: "2026-01-01T00:00:00.000Z",
    status: "active",
    assignedByUserId: "admin_1",
    assignmentReason: "initial_tenant_admin",
    metadata: {},
  },
];

const initialSupervisorRelationshipId = "10000000-0000-0000-0000-0000000000b1";

const runtimeAccessGrants: AccessGrant[] = [
  {
    id: "10000000-0000-0000-0000-000000000121",
    granteeUserId: "supervisor_1",
    resourceType: "portfolio",
    resourceId: portfolio.id,
    permissionKey: "portfolio.read",
    grantType: "supervisor_nomination",
    startsAt: "2026-01-01T00:00:00.000Z",
    grantedByUserId: "trainee_1",
    acceptedAt: "2026-01-01T09:00:00.000Z",
    status: "active",
    metadata: { supervisorRelationshipId: initialSupervisorRelationshipId },
  },
];

const runtimeAccessGrantEvents: AccessGrantEvent[] = [
  {
    id: "10000000-0000-0000-0000-000000000122",
    accessGrantId: "10000000-0000-0000-0000-000000000121",
    eventType: "created",
    actorUserId: "trainee_1",
    eventAt: "2026-01-01T09:00:00.000Z",
    after: { permissionKey: "portfolio.read" },
    metadata: {},
  },
];

const runtimeDelegations: Delegation[] = [
  {
    id: "10000000-0000-0000-0000-000000000123",
    fromUserId: "admin_1",
    toUserId: "reviewer_1",
    scopeType: "portfolio",
    scopeId: portfolio.id,
    permissionKey: "portfolio.read",
    startsAt: "2026-06-01T00:00:00.000Z",
    endsAt: "2026-07-31T23:59:59.000Z",
    reason: "ARCP preparation cover",
    approvedByUserId: "admin_1",
    status: "active",
    metadata: {},
  },
];

const runtimeSupportAccessSessions: SupportAccessSession[] = [
  {
    id: "10000000-0000-0000-0000-000000000124",
    supportUserId: "support_1",
    targetUserId: "trainee_1",
    reason: "Troubleshoot evidence upload issue",
    ticketReference: "SUP-1001",
    startsAt: "2026-06-30T08:00:00.000Z",
    endsAt: "2026-06-30T17:00:00.000Z",
    approvedByUserId: "admin_1",
    status: "active",
    readOnly: true,
    metadata: { approvalMode: "tenant_admin" },
  },
];

const initialPdpItem: PdpItem = {
  id: "10000000-0000-0000-0000-0000000000a1",
  portfolioId: portfolio.id,
  placementId: runtimeGeneralAdultPlacementId,
  reviewPeriodId: "10000000-0000-0000-0000-000000000133",
  title: "Assessment structure",
  learningNeed: "Structure biopsychosocial assessments consistently",
  objective: "Use a consistent biopsychosocial assessment format",
  actionPlan: "Apply the template in supervision and link one assessed case.",
  successCriteria: "Supervisor verifies the assessment structure is complete.",
  targetDate: "2027-02-03",
  priority: "normal",
  createdByUserId: portfolio.ownerUserId,
  status: "planned",
  curriculumNodeIds: ["hlo1"],
  evidenceActivityIds: [],
};

const initialSupervisorRelationship: SupervisorRelationship = {
  id: initialSupervisorRelationshipId,
  portfolioId: portfolio.id,
  traineeUserId: portfolio.ownerUserId,
  supervisorUserId: "supervisor_1",
  supervisorRole: "educational_supervisor",
  startsOn: "2026-01-01",
  nominatedByUserId: portfolio.ownerUserId,
  acceptedAt: "2026-01-01T09:00:00.000Z",
  status: "active",
};

const runtimeCareerEntries: CareerEntry[] = [
  {
    id: "10000000-0000-0000-0000-000000000130",
    portfolioId: portfolio.id,
    entryType: "training_post",
    title: "CT1 general adult psychiatry post",
    organisationId: runtimeHospitalOrganisationId,
    departmentId: runtimeGeneralAdultDepartmentId,
    startsOn: "2026-08-05",
    endsOn: "2027-02-03",
    ltftPercent: 100,
    description: "Verified training post for the first CT1 placement block.",
    verifiedByUserId: "admin_1",
    verifiedAt: "2026-06-30T09:00:00.000Z",
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeTrainingStageId = "10000000-0000-0000-0000-000000000131";
const runtimePlacementFolderId = "10000000-0000-0000-0000-000000000132";

const runtimePortfolioSettings: PortfolioSettings[] = [
  {
    id: "10000000-0000-0000-0000-000000000134",
    portfolioId: portfolio.id,
    allowSupervisorComments: true,
    allowTraineePrivateReflections: true,
    allowExternalAssessors: true,
    requireAiRedactionBeforeSubmit: false,
    requireSupervisorAttestationForCaseImport: true,
    settings: { defaultEvidenceVisibility: "private" },
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeTrainingStages: TrainingStage[] = [
  {
    id: runtimeTrainingStageId,
    portfolioId: portfolio.id,
    code: "CT1",
    title: "Core Training Year 1",
    startsOn: "2026-08-05",
    endsOn: "2027-08-03",
    ltftPercent: 100,
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimePortfolioFolders: PortfolioFolder[] = [
  {
    id: runtimePlacementFolderId,
    portfolioId: portfolio.id,
    trainingStageId: runtimeTrainingStageId,
    folderType: "placement",
    name: "General adult psychiatry placement folder",
    description: "Placement folder for CT1 general adult psychiatry evidence.",
    startsOn: "2026-08-05",
    endsOn: "2027-02-03",
    sortOrder: 10,
    includedInReviewsByDefault: true,
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeReviewPeriods: ReviewPeriod[] = [
  {
    id: "10000000-0000-0000-0000-000000000133",
    portfolioId: portfolio.id,
    trainingStageId: runtimeTrainingStageId,
    folderId: runtimePlacementFolderId,
    name: "General adult placement review",
    reviewType: "placement",
    startsOn: "2026-08-05",
    endsOn: "2027-02-03",
    lockStatus: "open",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimePortfolioTypes: PortfolioType[] = [
  {
    id: runtimePortfolioTypeId,
    tenantId: portfolio.tenantId,
    name: "Psychiatry Trainee",
    description: "Default portfolio type for psychiatry training portfolios.",
    ownerRoleKey: "trainee",
    ownerOrganisationId: runtimeSchoolOrganisationId,
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimePortfolioTypeVersions: PortfolioTypeVersion[] = [
  {
    id: runtimePortfolioTypeVersionId,
    portfolioTypeId: runtimePortfolioTypeId,
    versionLabel: "2026 default layout",
    effectiveFrom: "2026-08-01T00:00:00.000Z",
    defaultLayout: {
      sections: ["career_history", "folders", "activities", "pdp", "reviews"],
    },
    defaultFolderRules: {
      createTrainingLevelFolders: true,
      createPlacementFoldersFromCareerHistory: true,
    },
    defaultActivityTemplates: {
      enabledTypes: [
        "reflection",
        "case_log",
        "supervision_note",
        "certificate",
      ],
    },
    defaultPermissions: {
      ownerRole: "trainee",
      supervisorCanComment: true,
      reviewerCanReadSubmitted: true,
    },
    schema: { trainingLevels: ["CT1", "CT2", "CT3"] },
    publicationStatus: "published",
    publishedAt: "2026-06-30T09:00:00.000Z",
    publishedByUserId: "admin_1",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeActivityTemplates: ActivityTemplate[] = [
  {
    id: runtimeCaseLogTemplateId,
    tenantId: portfolio.tenantId,
    portfolioTypeId: runtimePortfolioTypeId,
    name: "Case Log",
    activityType: "case_log",
    description:
      "Structured clinical case log template for de-identified encounters.",
    iconKey: "clipboard-list",
    ownerOrganisationId: runtimeSchoolOrganisationId,
    status: "active",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeActivityTemplateVersions: ActivityTemplateVersion[] = [
  {
    id: runtimeCaseLogTemplateVersionId,
    activityTemplateId: runtimeCaseLogTemplateId,
    versionLabel: "2026 case log",
    effectiveFrom: "2026-08-01T00:00:00.000Z",
    schema: {
      fields: [
        "caseDate",
        "specialty",
        "setting",
        "patientAgeBand",
        "diagnosisCategory",
        "traineeRole",
        "deidentifiedConfirmed",
      ],
      required: ["specialty", "setting", "deidentifiedConfirmed"],
      redactionRequired: true,
    },
    publicationStatus: "published",
    publishedAt: "2026-06-30T09:30:00.000Z",
    publishedByUserId: "admin_1",
    metadata: { source: "runtime_fixture" },
  },
];

const runtimeActivityTemplateVisibilityRules: ActivityTemplateVisibilityRule[] =
  [
    {
      id: "10000000-0000-0000-0000-000000000139",
      activityTemplateVersionId: runtimeCaseLogTemplateVersionId,
      roleKey: "trainee",
      canCreate: true,
      canView: true,
      canEditBeforeSubmit: true,
      canComment: false,
      canMapToCurriculum: true,
      constraints: { requireDeidentifiedConfirmation: true },
      status: "active",
      metadata: { source: "runtime_fixture" },
    },
    {
      id: "10000000-0000-0000-0000-00000000013a",
      activityTemplateVersionId: runtimeCaseLogTemplateVersionId,
      roleKey: "clinical_supervisor",
      canCreate: false,
      canView: true,
      canEditBeforeSubmit: false,
      canComment: true,
      canMapToCurriculum: false,
      constraints: { submittedOnly: true },
      status: "active",
      metadata: { source: "runtime_fixture" },
    },
    {
      id: "10000000-0000-0000-0000-00000000013b",
      activityTemplateVersionId: runtimeCaseLogTemplateVersionId,
      roleKey: "arcp_reviewer",
      canCreate: false,
      canView: true,
      canEditBeforeSubmit: false,
      canComment: false,
      canMapToCurriculum: false,
      constraints: { reviewerVisibleOnly: true },
      status: "active",
      metadata: { source: "runtime_fixture" },
    },
  ];

export type RuntimeStore = {
  organisations: Organisation[];
  organisationEdges: OrganisationEdge[];
  organisationMemberships: OrganisationMembership[];
  trainingSites: TrainingSite[];
  departments: Department[];
  placements: OrganisationPlacement[];
  placementOpportunities: PlacementOpportunity[];
  userProfiles: UserProfile[];
  userIdentifiers: UserIdentifier[];
  professionalRegistrations: ProfessionalRegistration[];
  programmes: Programme[];
  cohorts: Cohort[];
  cohortMemberships: CohortMembership[];
  roleDefinitions: RoleDefinition[];
  permissionDefinitions: PermissionDefinition[];
  rolePermissionDefaults: RolePermissionDefault[];
  roleBindings: RoleBinding[];
  accessGrants: AccessGrant[];
  accessGrantEvents: AccessGrantEvent[];
  delegations: Delegation[];
  supportAccessSessions: SupportAccessSession[];
  requirementSets: RequirementSet[];
  requirementRules: RequirementRule[];
  requirementProgressSnapshots: RequirementProgressSnapshot[];
  portfolio: Portfolio;
  portfolioTypes: PortfolioType[];
  portfolioTypeVersions: PortfolioTypeVersion[];
  activityTemplates: ActivityTemplate[];
  activityTemplateVersions: ActivityTemplateVersion[];
  activityTemplateVisibilityRules: ActivityTemplateVisibilityRule[];
  portfolioSettings: PortfolioSettings[];
  trainingStages: TrainingStage[];
  portfolioFolders: PortfolioFolder[];
  reviewPeriods: ReviewPeriod[];
  careerEntries: CareerEntry[];
  activities: Activity[];
  activityAttachments: ActivityAttachment[];
  activityComments: ActivityComment[];
  activityRevisions: ActivityRevision[];
  activityCurriculumMappings: ActivityCurriculumMapping[];
  activityFlags: ActivityFlag[];
  activityLinks: ActivityLink[];
  caseLogSafetyChecks: CaseLogSafetyCheck[];
  tags: ActivityTag[];
  activityTagAssignments: ActivityTagAssignment[];
  fileContents: RuntimeFileContent[];
  pdpItems: PdpItem[];
  pdpEvidenceLinks: PdpEvidenceLink[];
  pdpCurriculumMappings: PdpCurriculumMapping[];
  coverageSnapshots: CoverageSnapshotRecord[];
  pdpActions: PdpAction[];
  pdpReviews: PdpReview[];
  assessmentRequests: AssessmentRequest[];
  assessmentRequestEvents: AssessmentRequestEvent[];
  assessmentReminders: AssessmentReminder[];
  assessmentCaseLinks: AssessmentCaseLink[];
  formSubmissions: FormSubmission[];
  formCurriculumMappings: FormCurriculumMapping[];
  formSubmissionRevisions: FormSubmissionRevision[];
  formSignatures: FormSignature[];
  reviewRequests: ReviewRequest[];
  reviewRequestEvents: ReviewRequestEvent[];
  supervisionMeetings: SupervisionMeeting[];
  supervisionMeetingAttendees: SupervisionMeetingAttendee[];
  supervisionActions: SupervisionAction[];
  supervisorRelationships: SupervisorRelationship[];
  supervisorRelationshipEvents: SupervisorRelationshipEvent[];
  supervisorReports: SupervisorReport[];
  msfReports: MsfReport[];
  msfReleaseEvents: MsfReleaseEvent[];
  patientFeedbackCycles: MsfCycle[];
  patientFeedbackNominations: MsfRaterNomination[];
  patientFeedbackResponses: MsfResponse[];
  patientFeedbackResponseFormSubmissionIds: string[];
  patientFeedbackResponseAnswers: Record<string, unknown>[];
  arcpEvents: ArcpEvent[];
  arcpPanels: ArcpPanel[];
  arcpPanelMembers: ArcpPanelMember[];
  arcpEvidencePackages: ArcpEvidencePackage[];
  arcpOutcomes: ArcpOutcome[];
  arcpSignoffs: ArcpSignoff[];
  arcpReleaseEvents: ArcpReleaseEvent[];
  arcpReviewerNotes: ArcpReviewerNote[];
  arcpAppeals: ArcpAppeal[];
  arcpActionItems: ArcpActionItem[];
  arcpReviewerAssignments: ArcpReviewerAssignment[];
  arcpAccessWindows: ArcpAccessWindow[];
  arcpPreparationChecks: ArcpPreparationCheck[];
  aiSuggestions: AiSuggestion[];
  exportJobs: ExportJob[];
  auditEvents: ExportAuditEvent[];
  importBatches: ImportBatch[];
  importRows: ImportRow[];
  importTemplates: ImportMappingTemplate[];
  retentionPolicies: DataRetentionPolicy[];
  archiveJobs: ArchiveJob[];
  examTypes: ExamType[];
  examDiets: ExamDiet[];
  examResults: ExamResultRecord[];
  mandatoryEvidenceItems: MandatoryEvidenceItem[];
  certificationRecords: CertificationRecord[];
  trainingTimeRecords: TrainingTimeRecord[];
  caseTransfers: CaseTransferRequest[];
  importedCases: ImportedCaseEvidence[];
  lmsAttendanceImports: LmsAttendanceImport[];
  hrPlacementImports: HrPlacementImport[];
  mcpInvocations: McpInvocation[];
  mcpClients: McpClient[];
  mcpToolDefinitions: McpToolDefinition[];
  mcpToolPermissions: McpToolPermission[];
  integrationConnections: IntegrationConnection[];
  smartLaunchSessions: SmartLaunchSession[];
  sourceResourceReferences: SourceResourceReference[];
  dataSharingAgreements: DataSharingAgreement[];
  externalIdentityLinks: ExternalIdentityLink[];
  serviceAccounts: IntegrationServiceAccount[];
  syncRuns: IntegrationSyncRun[];
  webhookEvents: WebhookEvent[];
  notifications: Notification[];
  notificationTemplates: NotificationTemplate[];
  notificationPreferences: NotificationPreference[];
  securityEvents: SecurityEvent[];
  tasks: WorkflowTask[];
  workflowEvents: WorkflowEvent[];
  workflowRules: WorkflowRule[];
  portfolioDashboardSnapshots: PortfolioDashboardSnapshot[];
  programmeDashboardSnapshots: ProgrammeDashboardSnapshot[];
  organisationDashboardSnapshots: OrganisationDashboardSnapshot[];
};

export const runtimeStore: RuntimeStore = {
  organisations: runtimeOrganisations,
  organisationEdges: runtimeOrganisationEdges,
  organisationMemberships: runtimeOrganisationMemberships,
  trainingSites: runtimeTrainingSites,
  departments: runtimeDepartments,
  placements: runtimeOrganisationPlacements,
  placementOpportunities: runtimePlacementOpportunities,
  userProfiles: runtimeUserProfiles,
  userIdentifiers: runtimeUserIdentifiers,
  professionalRegistrations: runtimeProfessionalRegistrations,
  programmes: runtimeProgrammes,
  cohorts: runtimeCohorts,
  cohortMemberships: runtimeCohortMemberships,
  roleDefinitions: runtimeRoleDefinitions,
  permissionDefinitions: runtimePermissionDefinitions,
  rolePermissionDefaults: runtimeRolePermissionDefaults,
  roleBindings: runtimeRoleBindings,
  accessGrants: runtimeAccessGrants,
  accessGrantEvents: runtimeAccessGrantEvents,
  delegations: runtimeDelegations,
  supportAccessSessions: runtimeSupportAccessSessions,
  requirementSets: runtimeRequirementSets,
  requirementRules: runtimeRequirementRules,
  requirementProgressSnapshots: [],
  portfolio,
  portfolioTypes: runtimePortfolioTypes,
  portfolioTypeVersions: runtimePortfolioTypeVersions,
  activityTemplates: runtimeActivityTemplates,
  activityTemplateVersions: runtimeActivityTemplateVersions,
  activityTemplateVisibilityRules: runtimeActivityTemplateVisibilityRules,
  portfolioSettings: runtimePortfolioSettings,
  trainingStages: runtimeTrainingStages,
  portfolioFolders: runtimePortfolioFolders,
  reviewPeriods: runtimeReviewPeriods,
  careerEntries: runtimeCareerEntries,
  activities: [],
  activityAttachments: [],
  activityComments: [],
  activityRevisions: [],
  activityCurriculumMappings: [],
  activityFlags: [],
  activityLinks: [],
  caseLogSafetyChecks: [],
  tags: [],
  activityTagAssignments: [],
  fileContents: [],
  pdpItems: [initialPdpItem],
  pdpEvidenceLinks: [],
  pdpCurriculumMappings: [],
  coverageSnapshots: [],
  pdpActions: [],
  pdpReviews: [],
  assessmentRequests: [],
  assessmentRequestEvents: [],
  assessmentReminders: [],
  assessmentCaseLinks: [],
  formSubmissions: [],
  formCurriculumMappings: [],
  formSubmissionRevisions: [],
  formSignatures: [],
  reviewRequests: [],
  reviewRequestEvents: [],
  supervisionMeetings: [],
  supervisionMeetingAttendees: [],
  supervisionActions: [],
  supervisorRelationships: [initialSupervisorRelationship],
  supervisorRelationshipEvents: [],
  supervisorReports: [],
  msfReports: [],
  msfReleaseEvents: [],
  patientFeedbackCycles: [],
  patientFeedbackNominations: [],
  patientFeedbackResponses: [],
  patientFeedbackResponseFormSubmissionIds: [],
  patientFeedbackResponseAnswers: [],
  arcpEvents: [],
  arcpPanels: [],
  arcpPanelMembers: [],
  arcpEvidencePackages: [],
  arcpOutcomes: [],
  arcpSignoffs: [],
  arcpReleaseEvents: [],
  arcpReviewerNotes: [],
  arcpAppeals: [],
  arcpActionItems: [],
  arcpReviewerAssignments: [],
  arcpAccessWindows: [],
  arcpPreparationChecks: [],
  aiSuggestions: [],
  exportJobs: [],
  auditEvents: [],
  importBatches: [],
  importRows: [],
  importTemplates: [],
  retentionPolicies: [],
  archiveJobs: [],
  examTypes: [],
  examDiets: [],
  examResults: [],
  mandatoryEvidenceItems: [],
  certificationRecords: [],
  trainingTimeRecords: [],
  caseTransfers: [],
  importedCases: [],
  lmsAttendanceImports: [],
  hrPlacementImports: [],
  mcpInvocations: [],
  mcpClients: [],
  mcpToolDefinitions: [],
  mcpToolPermissions: [],
  integrationConnections: [],
  smartLaunchSessions: [],
  sourceResourceReferences: [],
  dataSharingAgreements: [],
  externalIdentityLinks: [],
  serviceAccounts: [],
  syncRuns: [],
  webhookEvents: [],
  notifications: [],
  notificationTemplates: [],
  notificationPreferences: [],
  securityEvents: [],
  tasks: [],
  workflowEvents: [],
  workflowRules: [],
  portfolioDashboardSnapshots: [],
  programmeDashboardSnapshots: [],
  organisationDashboardSnapshots: [],
};

const initialRuntimeArrays = Object.fromEntries(
  Object.entries(runtimeStore).flatMap(([key, value]) =>
    Array.isArray(value) ? [[key, [...value]]] : [],
  ),
) as Record<string, unknown[]>;

export function resetRuntimeStore() {
  for (const [key, initialValue] of Object.entries(initialRuntimeArrays)) {
    const currentValue = (runtimeStore as Record<string, unknown>)[key];
    if (Array.isArray(currentValue)) {
      currentValue.splice(0, currentValue.length, ...initialValue);
    }
  }
}
