export const identityFeatureName = "identity" as const;

export type UserProfile = {
  userId: string;
  tenantId: string;
  fullName: string;
  preferredName?: string;
  displayName: string;
  primaryEmail: string;
  phone?: string;
  timezone: string;
  locale: string;
  status: "active" | "inactive" | "archived";
  onboardingStatus: "pending" | "complete" | "blocked";
  profileCompletedAt?: string;
  metadata: Record<string, unknown>;
};

export type UserIdentifier = {
  id: string;
  userId: string;
  identifierType: string;
  identifierValue: string;
  issuingBody?: string;
  verifiedAt?: string;
  verifiedByUserId?: string;
  expiresAt?: string;
  isPrimary: boolean;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type ProfessionalRegistration = {
  id: string;
  userId: string;
  profession: string;
  regulator: string;
  registrationNumber: string;
  registrationStatus: "active" | "inactive" | "expired" | "suspended";
  validFrom?: string;
  validTo?: string;
  specialty?: string;
  grade?: string;
  verifiedAt?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type Programme = {
  id: string;
  tenantId: string;
  organisationId: string;
  name: string;
  programmeType: string;
  specialty?: string;
  qualificationAwarded?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type Cohort = {
  id: string;
  tenantId: string;
  programmeId: string;
  name: string;
  intakeDate?: string;
  expectedCompletionDate?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type CohortMembership = {
  id: string;
  cohortId: string;
  programmeId?: string;
  userId: string;
  portfolioId?: string;
  joinedAt?: string;
  leftAt?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type RoleDefinition = {
  id: string;
  tenantId?: string;
  key: string;
  name: string;
  description?: string;
  isSystemRole: boolean;
  isAssignableByAdmin: boolean;
  isAssignableByTrainee: boolean;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type PermissionDefinition = {
  id: string;
  key: string;
  resourceType: string;
  action: string;
  description?: string;
  riskLevel: "low" | "medium" | "high" | "restricted";
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type RolePermissionDefault = {
  id: string;
  roleDefinitionId: string;
  permissionDefinitionId: string;
  allowed: boolean;
  constraints: Record<string, unknown>;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type RoleBinding = {
  id: string;
  userId: string;
  roleDefinitionId: string;
  roleKey?: string;
  scopeType: string;
  scopeId: string;
  startsAt?: string;
  endsAt?: string;
  assignedByUserId?: string;
  assignmentReason?: string;
  status: "active" | "inactive" | "revoked" | "expired";
  metadata: Record<string, unknown>;
};

export type AccessGrant = {
  id: string;
  granteeUserId: string;
  resourceType: string;
  resourceId: string;
  permissionKey: string;
  grantType: string;
  startsAt?: string;
  endsAt?: string;
  grantedByUserId?: string;
  acceptedAt?: string;
  revokedAt?: string;
  revokedByUserId?: string;
  revokeReason?: string;
  status: "active" | "pending" | "revoked" | "expired";
  metadata: Record<string, unknown>;
};

export type AccessGrantEvent = {
  id: string;
  accessGrantId: string;
  eventType: "created" | "accepted" | "extended" | "narrowed" | "revoked" | "expired";
  actorUserId?: string;
  eventAt: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  metadata: Record<string, unknown>;
};

export type Delegation = {
  id: string;
  fromUserId: string;
  toUserId: string;
  scopeType: string;
  scopeId: string;
  permissionKey: string;
  startsAt?: string;
  endsAt?: string;
  reason?: string;
  approvedByUserId?: string;
  status: "active" | "pending" | "revoked" | "expired";
  metadata: Record<string, unknown>;
};

export type SupportAccessSession = {
  id: string;
  supportUserId: string;
  targetUserId: string;
  reason: string;
  ticketReference?: string;
  startsAt: string;
  endsAt: string;
  approvedByUserId?: string;
  status: "active" | "pending" | "revoked" | "expired";
  readOnly: boolean;
  metadata: Record<string, unknown>;
};

export type IdentityPermissionAuditSourceType =
  | "role_binding"
  | "access_grant"
  | "delegation"
  | "support_access"
  | "cohort_membership";

export type IdentityPermissionAuditDecision = "allowed" | "pending" | "blocked";

export type IdentityPermissionAuditEntry = {
  id: string;
  userId: string;
  displayName?: string;
  permissionKey: string;
  resourceType: string;
  action: string;
  riskLevel: "low" | "medium" | "high" | "restricted";
  scopeType: string;
  scopeId: string;
  sourceType: IdentityPermissionAuditSourceType;
  sourceId: string;
  sourceStatus: string;
  decision: IdentityPermissionAuditDecision;
  reason: string;
  evidence: string[];
};

export type IdentityPermissionAuditReport = {
  generatedAt: string;
  summary: {
    entries: number;
    allowed: number;
    pending: number;
    blocked: number;
    highRisk: number;
    restricted: number;
    usersCovered: number;
    sourceTypes: Record<IdentityPermissionAuditSourceType, number>;
  };
  entries: IdentityPermissionAuditEntry[];
};

export type IdentityGovernanceSummary = {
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

export type IdentityGovernanceState = {
  summary: IdentityGovernanceSummary;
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
};
