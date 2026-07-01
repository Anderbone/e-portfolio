import { randomUUID } from "node:crypto";
import {
  identityFeatureName,
  type AccessGrant,
  type Cohort,
  type CohortMembership,
  type Delegation,
  type IdentityGovernanceState,
  type IdentityPermissionAuditDecision,
  type IdentityPermissionAuditEntry,
  type IdentityPermissionAuditReport,
  type IdentityPermissionAuditSourceType,
  type PermissionDefinition,
  type RoleBinding,
  type RoleDefinition,
  type SupportAccessSession,
  type UserProfile,
} from "../types/index.js";

export function createIdentityService() {
  return {
    feature: identityFeatureName,
    createRoleBinding,
    createAccessGrant,
    createCohortMembership,
    leaveCohortMembership,
    createDelegation,
    revokeDelegation,
    createSupportAccessSession,
    approveSupportAccessSession,
    revokeSupportAccessSession,
    createPermissionAuditReport,
    summarizeIdentityGovernance,
  };
}

export function createRoleBinding(input: {
  user: UserProfile;
  roleDefinition: RoleDefinition;
  scopeType: string;
  scopeId: string;
  assignedByUserId?: string;
  assignmentReason?: string;
  startsAt?: string;
  endsAt?: string;
  metadata?: Record<string, unknown>;
}): RoleBinding {
  if (input.user.status !== "active") {
    throw new Error("Role bindings require an active user profile.");
  }
  if (input.roleDefinition.status !== "active") {
    throw new Error("Role bindings require an active role definition.");
  }
  if (!input.roleDefinition.isAssignableByAdmin) {
    throw new Error("Role is not assignable by administrators.");
  }
  if (!input.scopeType.trim()) throw new Error("Role scope type is required.");
  if (!input.scopeId.trim()) throw new Error("Role scope id is required.");

  return {
    id: randomUUID(),
    userId: input.user.userId,
    roleDefinitionId: input.roleDefinition.id,
    roleKey: input.roleDefinition.key,
    scopeType: input.scopeType.trim(),
    scopeId: input.scopeId.trim(),
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    assignedByUserId: input.assignedByUserId,
    assignmentReason: input.assignmentReason?.trim() || undefined,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createAccessGrant(input: {
  granteeUserId: string;
  resourceType: string;
  resourceId: string;
  permissionKey: string;
  grantType: string;
  grantedByUserId?: string;
  startsAt?: string;
  endsAt?: string;
  acceptedAt?: string;
  metadata?: Record<string, unknown>;
}): AccessGrant {
  if (!input.granteeUserId.trim()) throw new Error("Grant user is required.");
  if (!input.resourceType.trim()) throw new Error("Grant resource type is required.");
  if (!input.resourceId.trim()) throw new Error("Grant resource id is required.");
  if (!input.permissionKey.trim()) throw new Error("Grant permission is required.");

  return {
    id: randomUUID(),
    granteeUserId: input.granteeUserId.trim(),
    resourceType: input.resourceType.trim(),
    resourceId: input.resourceId.trim(),
    permissionKey: input.permissionKey.trim(),
    grantType: input.grantType.trim(),
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    grantedByUserId: input.grantedByUserId,
    acceptedAt: input.acceptedAt,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createCohortMembership(input: {
  user: UserProfile;
  cohort: Cohort;
  portfolioId?: string;
  joinedAt?: string;
  metadata?: Record<string, unknown>;
}): CohortMembership {
  if (input.user.status !== "active") {
    throw new Error("Cohort memberships require an active user profile.");
  }
  if (input.cohort.status !== "active") {
    throw new Error("Cohort memberships require an active cohort.");
  }

  return {
    id: randomUUID(),
    cohortId: input.cohort.id,
    programmeId: input.cohort.programmeId,
    userId: input.user.userId,
    portfolioId: input.portfolioId,
    joinedAt: input.joinedAt ?? new Date().toISOString(),
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function leaveCohortMembership(
  membership: CohortMembership,
  input: { leftAt?: string; reason?: string },
): CohortMembership {
  if (membership.status !== "active") {
    throw new Error("Only active cohort memberships can be ended.");
  }

  return {
    ...membership,
    leftAt: input.leftAt ?? new Date().toISOString(),
    status: "inactive",
    metadata: {
      ...membership.metadata,
      leaveReason: input.reason?.trim() || "identity_governance_membership_update",
    },
  };
}

export function createDelegation(input: {
  fromUserId: string;
  toUserId: string;
  scopeType: string;
  scopeId: string;
  permissionKey: string;
  startsAt?: string;
  endsAt?: string;
  reason?: string;
  approvedByUserId?: string;
  metadata?: Record<string, unknown>;
}): Delegation {
  if (!input.fromUserId.trim()) throw new Error("Delegating user is required.");
  if (!input.toUserId.trim()) throw new Error("Delegate user is required.");
  if (input.fromUserId.trim() === input.toUserId.trim()) {
    throw new Error("Delegation requires different users.");
  }
  if (!input.scopeType.trim()) throw new Error("Delegation scope type is required.");
  if (!input.scopeId.trim()) throw new Error("Delegation scope id is required.");
  if (!input.permissionKey.trim()) throw new Error("Delegation permission is required.");
  ensureDateOrder(input.startsAt, input.endsAt, "Delegation");

  return {
    id: randomUUID(),
    fromUserId: input.fromUserId.trim(),
    toUserId: input.toUserId.trim(),
    scopeType: input.scopeType.trim(),
    scopeId: input.scopeId.trim(),
    permissionKey: input.permissionKey.trim(),
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    reason: input.reason?.trim() || undefined,
    approvedByUserId: input.approvedByUserId,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function revokeDelegation(
  delegation: Delegation,
  input: { revokedByUserId: string; revokeReason?: string; revokedAt?: string },
): Delegation {
  if (delegation.status !== "active" && delegation.status !== "pending") {
    throw new Error("Only active or pending delegations can be revoked.");
  }
  if (!input.revokedByUserId.trim()) throw new Error("Revoking user is required.");

  return {
    ...delegation,
    status: "revoked",
    metadata: {
      ...delegation.metadata,
      revokedByUserId: input.revokedByUserId.trim(),
      revokeReason: input.revokeReason?.trim() || "identity_governance_revocation",
      revokedAt: input.revokedAt ?? new Date().toISOString(),
    },
  };
}

export function createSupportAccessSession(input: {
  supportUserId: string;
  targetUserId: string;
  reason: string;
  ticketReference?: string;
  startsAt: string;
  endsAt: string;
  readOnly?: boolean;
  metadata?: Record<string, unknown>;
}): SupportAccessSession {
  if (!input.supportUserId.trim()) throw new Error("Support user is required.");
  if (!input.targetUserId.trim()) throw new Error("Target user is required.");
  if (input.supportUserId.trim() === input.targetUserId.trim()) {
    throw new Error("Support access requires different users.");
  }
  if (!input.reason.trim()) throw new Error("Support access reason is required.");
  if (!input.startsAt.trim()) throw new Error("Support access start is required.");
  if (!input.endsAt.trim()) throw new Error("Support access end is required.");
  ensureDateOrder(input.startsAt, input.endsAt, "Support access");

  return {
    id: randomUUID(),
    supportUserId: input.supportUserId.trim(),
    targetUserId: input.targetUserId.trim(),
    reason: input.reason.trim(),
    ticketReference: input.ticketReference?.trim() || undefined,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    status: "pending",
    readOnly: input.readOnly ?? true,
    metadata: input.metadata ?? {},
  };
}

export function approveSupportAccessSession(
  session: SupportAccessSession,
  input: { approvedByUserId: string; approvedAt?: string },
): SupportAccessSession {
  if (session.status !== "pending") {
    throw new Error("Only pending support access sessions can be approved.");
  }
  if (!input.approvedByUserId.trim()) throw new Error("Approving user is required.");

  return {
    ...session,
    approvedByUserId: input.approvedByUserId.trim(),
    status: "active",
    metadata: {
      ...session.metadata,
      approvedAt: input.approvedAt ?? new Date().toISOString(),
    },
  };
}

export function revokeSupportAccessSession(
  session: SupportAccessSession,
  input: { revokedByUserId: string; revokeReason?: string; revokedAt?: string },
): SupportAccessSession {
  if (session.status !== "active" && session.status !== "pending") {
    throw new Error("Only active or pending support access sessions can be revoked.");
  }
  if (!input.revokedByUserId.trim()) throw new Error("Revoking user is required.");

  return {
    ...session,
    status: "revoked",
    metadata: {
      ...session.metadata,
      revokedByUserId: input.revokedByUserId.trim(),
      revokeReason: input.revokeReason?.trim() || "support_access_revocation",
      revokedAt: input.revokedAt ?? new Date().toISOString(),
    },
  };
}

export function summarizeIdentityGovernance(
  state: Omit<IdentityGovernanceState, "summary">,
) {
  return {
    userProfiles: state.userProfiles.length,
    activeUsers: state.userProfiles.filter((profile) => profile.status === "active").length,
    completedProfiles: state.userProfiles.filter(
      (profile) => profile.onboardingStatus === "complete",
    ).length,
    verifiedIdentifiers: state.userIdentifiers.filter((identifier) =>
      Boolean(identifier.verifiedAt),
    ).length,
    activeProfessionalRegistrations: state.professionalRegistrations.filter(
      (registration) => registration.registrationStatus === "active",
    ).length,
    roleDefinitions: state.roleDefinitions.length,
    permissionDefinitions: state.permissionDefinitions.length,
    highRiskPermissions: state.permissionDefinitions.filter(
      (permission) =>
        permission.riskLevel === "high" || permission.riskLevel === "restricted",
    ).length,
    rolePermissionDefaults: state.rolePermissionDefaults.length,
    activeRoleBindings: state.roleBindings.filter(
      (binding) => binding.status === "active",
    ).length,
    activeAccessGrants: state.accessGrants.filter((grant) => grant.status === "active")
      .length,
    activeDelegations: state.delegations.filter(
      (delegation) => delegation.status === "active",
    ).length,
    activeSupportSessions: state.supportAccessSessions.filter(
      (session) => session.status === "active",
    ).length,
    programmes: state.programmes.length,
    cohorts: state.cohorts.length,
    activeCohortMemberships: state.cohortMemberships.filter(
      (membership) => membership.status === "active",
    ).length,
  };
}

export function createPermissionAuditReport(
  state: IdentityGovernanceState,
  input: { generatedAt?: string } = {},
): IdentityPermissionAuditReport {
  const entries = [
    ...auditRoleBindings(state),
    ...auditAccessGrants(state),
    ...auditDelegations(state),
    ...auditSupportAccess(state),
    ...auditCohortMemberships(state),
  ].sort((a, b) =>
    [
      a.userId.localeCompare(b.userId),
      a.permissionKey.localeCompare(b.permissionKey),
      a.sourceType.localeCompare(b.sourceType),
      a.sourceId.localeCompare(b.sourceId),
    ].find((value) => value !== 0) ?? 0,
  );
  const sourceTypes = emptySourceTypeCounts();
  for (const entry of entries) {
    sourceTypes[entry.sourceType] += 1;
  }

  return {
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    summary: {
      entries: entries.length,
      allowed: entries.filter((entry) => entry.decision === "allowed").length,
      pending: entries.filter((entry) => entry.decision === "pending").length,
      blocked: entries.filter((entry) => entry.decision === "blocked").length,
      highRisk: entries.filter((entry) => entry.riskLevel === "high").length,
      restricted: entries.filter((entry) => entry.riskLevel === "restricted").length,
      usersCovered: new Set(entries.map((entry) => entry.userId)).size,
      sourceTypes,
    },
    entries,
  };
}

function ensureDateOrder(startsAt: string | undefined, endsAt: string | undefined, label: string) {
  if (!startsAt || !endsAt) return;
  if (Date.parse(endsAt) <= Date.parse(startsAt)) {
    throw new Error(`${label} end must be after start.`);
  }
}

function auditRoleBindings(
  state: IdentityGovernanceState,
): IdentityPermissionAuditEntry[] {
  return state.roleBindings.flatMap((binding) => {
    const role = state.roleDefinitions.find(
      (item) => item.id === binding.roleDefinitionId,
    );
    const defaults = state.rolePermissionDefaults.filter(
      (item) => item.roleDefinitionId === binding.roleDefinitionId,
    );
    return defaults.map((permissionDefault) => {
      const permission = state.permissionDefinitions.find(
        (item) => item.id === permissionDefault.permissionDefinitionId,
      );
      const decision = roleBindingDecision(binding, permissionDefault.allowed);
      return permissionAuditEntry(state, {
        sourceType: "role_binding",
        sourceId: binding.id,
        sourceStatus: binding.status,
        userId: binding.userId,
        permission,
        permissionKey: permission?.key ?? permissionDefault.permissionDefinitionId,
        resourceType: permission?.resourceType ?? "role",
        action: permission?.action ?? "assign",
        riskLevel: permission?.riskLevel ?? "low",
        scopeType: binding.scopeType,
        scopeId: binding.scopeId,
        decision,
        reason:
          decision === "allowed"
            ? "Active role binding and allowed role-permission default."
            : binding.status !== "active"
              ? "Role binding is not active."
              : "Role-permission default denies access.",
        evidence: [
          `role=${role?.key ?? binding.roleDefinitionId}`,
          `roleBinding=${binding.id}`,
          `default=${permissionDefault.id}`,
        ],
      });
    });
  });
}

function auditAccessGrants(
  state: IdentityGovernanceState,
): IdentityPermissionAuditEntry[] {
  return state.accessGrants.map((grant) =>
    permissionAuditEntry(state, {
      sourceType: "access_grant",
      sourceId: grant.id,
      sourceStatus: grant.status,
      userId: grant.granteeUserId,
      permission: findPermissionByKey(state, grant.permissionKey),
      permissionKey: grant.permissionKey,
      resourceType: grant.resourceType,
      action: findPermissionByKey(state, grant.permissionKey)?.action ?? "read",
      riskLevel: findPermissionByKey(state, grant.permissionKey)?.riskLevel ?? "low",
      scopeType: grant.resourceType,
      scopeId: grant.resourceId,
      decision: statusDecision(grant.status),
      reason:
        grant.status === "active" && !grant.revokedAt
          ? "Explicit access grant is active."
          : grant.status === "pending"
            ? "Explicit access grant is pending acceptance."
            : "Explicit access grant is revoked or expired.",
      evidence: [
        `grantType=${grant.grantType}`,
        `grant=${grant.id}`,
        grant.revokedAt ? `revokedAt=${grant.revokedAt}` : "notRevoked",
      ],
    }),
  );
}

function auditDelegations(
  state: IdentityGovernanceState,
): IdentityPermissionAuditEntry[] {
  return state.delegations.map((delegation) => {
    const permission = findPermissionByKey(state, delegation.permissionKey);
    return permissionAuditEntry(state, {
      sourceType: "delegation",
      sourceId: delegation.id,
      sourceStatus: delegation.status,
      userId: delegation.toUserId,
      permission,
      permissionKey: delegation.permissionKey,
      resourceType: permission?.resourceType ?? delegation.scopeType,
      action: permission?.action ?? "read",
      riskLevel: permission?.riskLevel ?? "low",
      scopeType: delegation.scopeType,
      scopeId: delegation.scopeId,
      decision: statusDecision(delegation.status),
      reason:
        delegation.status === "active"
          ? "Delegated permission is active."
          : delegation.status === "pending"
            ? "Delegated permission is pending approval."
            : "Delegated permission is revoked or expired.",
      evidence: [
        `from=${delegation.fromUserId}`,
        `delegation=${delegation.id}`,
        delegation.approvedByUserId
          ? `approvedBy=${delegation.approvedByUserId}`
          : "notApproved",
      ],
    });
  });
}

function auditSupportAccess(
  state: IdentityGovernanceState,
): IdentityPermissionAuditEntry[] {
  return state.supportAccessSessions.map((session) => {
    const permission = findPermissionByKey(state, "support.read_only_session");
    return permissionAuditEntry(state, {
      sourceType: "support_access",
      sourceId: session.id,
      sourceStatus: session.status,
      userId: session.supportUserId,
      permission,
      permissionKey: permission?.key ?? "support.read_only_session",
      resourceType: "user_profile",
      action: session.readOnly ? "read" : "update",
      riskLevel: permission?.riskLevel ?? "restricted",
      scopeType: "user_profile",
      scopeId: session.targetUserId,
      decision: statusDecision(session.status),
      reason:
        session.status === "active"
          ? "Approved support access session is active."
          : session.status === "pending"
            ? "Support access is pending approval."
            : "Support access is revoked or expired.",
      evidence: [
        `ticket=${session.ticketReference ?? "none"}`,
        `readOnly=${String(session.readOnly)}`,
        session.approvedByUserId
          ? `approvedBy=${session.approvedByUserId}`
          : "notApproved",
      ],
    });
  });
}

function auditCohortMemberships(
  state: IdentityGovernanceState,
): IdentityPermissionAuditEntry[] {
  return state.cohortMemberships.map((membership) => {
    const cohort = state.cohorts.find((item) => item.id === membership.cohortId);
    const programme = state.programmes.find(
      (item) => item.id === (membership.programmeId ?? cohort?.programmeId),
    );
    return permissionAuditEntry(state, {
      sourceType: "cohort_membership",
      sourceId: membership.id,
      sourceStatus: membership.status,
      userId: membership.userId,
      permissionKey: "programme.membership",
      resourceType: "programme",
      action: "membership",
      riskLevel: "low",
      scopeType: "cohort",
      scopeId: membership.cohortId,
      decision: membership.status === "active" ? "allowed" : "blocked",
      reason:
        membership.status === "active"
          ? "Active cohort membership contributes programme-scoped access."
          : "Cohort membership has ended or is archived.",
      evidence: [
        `programme=${programme?.name ?? membership.programmeId ?? "unknown"}`,
        `cohort=${cohort?.name ?? membership.cohortId}`,
        membership.portfolioId ? `portfolio=${membership.portfolioId}` : "noPortfolio",
      ],
    });
  });
}

function permissionAuditEntry(
  state: IdentityGovernanceState,
  input: {
    sourceType: IdentityPermissionAuditSourceType;
    sourceId: string;
    sourceStatus: string;
    userId: string;
    permission?: PermissionDefinition;
    permissionKey: string;
    resourceType: string;
    action: string;
    riskLevel: "low" | "medium" | "high" | "restricted";
    scopeType: string;
    scopeId: string;
    decision: IdentityPermissionAuditDecision;
    reason: string;
    evidence: string[];
  },
): IdentityPermissionAuditEntry {
  const user = state.userProfiles.find((profile) => profile.userId === input.userId);
  const decision =
    user?.status === "active" || !user ? input.decision : "blocked";
  const evidence =
    user?.status === "active" || !user
      ? input.evidence
      : [...input.evidence, `userStatus=${user.status}`];

  return {
    id: `${input.sourceType}:${input.sourceId}:${input.permissionKey}`,
    userId: input.userId,
    displayName: user?.displayName,
    permissionKey: input.permissionKey,
    resourceType: input.permission?.resourceType ?? input.resourceType,
    action: input.permission?.action ?? input.action,
    riskLevel: input.permission?.riskLevel ?? input.riskLevel,
    scopeType: input.scopeType,
    scopeId: input.scopeId,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    sourceStatus: input.sourceStatus,
    decision,
    reason:
      decision === input.decision
        ? input.reason
        : "User profile is not active.",
    evidence,
  };
}

function roleBindingDecision(
  binding: RoleBinding,
  defaultAllows: boolean,
): IdentityPermissionAuditDecision {
  if (binding.status !== "active") return "blocked";
  return defaultAllows ? "allowed" : "blocked";
}

function statusDecision(status: string): IdentityPermissionAuditDecision {
  if (status === "active") return "allowed";
  if (status === "pending") return "pending";
  return "blocked";
}

function findPermissionByKey(
  state: IdentityGovernanceState,
  permissionKey: string,
) {
  return state.permissionDefinitions.find(
    (permission) => permission.key === permissionKey,
  );
}

function emptySourceTypeCounts(): Record<IdentityPermissionAuditSourceType, number> {
  return {
    role_binding: 0,
    access_grant: 0,
    delegation: 0,
    support_access: 0,
    cohort_membership: 0,
  };
}
