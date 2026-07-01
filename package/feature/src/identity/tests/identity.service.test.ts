import { describe, expect, it } from "vitest";
import {
  approveSupportAccessSession,
  createCohortMembership,
  createDelegation,
  createPermissionAuditReport,
  createRoleBinding,
  createSupportAccessSession,
  leaveCohortMembership,
  revokeDelegation,
  revokeSupportAccessSession,
  summarizeIdentityGovernance,
} from "../service/index.js";
import type {
  IdentityGovernanceState,
  RoleDefinition,
  UserProfile,
} from "../types/index.js";

const user: UserProfile = {
  userId: "auditor_1",
  tenantId: "10000000-0000-0000-0000-000000000001",
  fullName: "Audit User",
  displayName: "Audit User",
  primaryEmail: "auditor@example.com",
  timezone: "Europe/London",
  locale: "en-GB",
  status: "active",
  onboardingStatus: "complete",
  profileCompletedAt: "2026-06-30T08:00:00.000Z",
  metadata: {},
};

const auditorRole: RoleDefinition = {
  id: "10000000-0000-0000-0000-000000000081",
  tenantId: user.tenantId,
  key: "auditor",
  name: "Auditor",
  isSystemRole: true,
  isAssignableByAdmin: true,
  isAssignableByTrainee: false,
  status: "active",
  metadata: {},
};

const cohort = {
  id: "10000000-0000-0000-0000-000000000125",
  tenantId: user.tenantId,
  programmeId: "10000000-0000-0000-0000-000000000004",
  name: "CT1 2026 intake",
  status: "active" as const,
  metadata: {},
};

describe("identity service", () => {
  it("creates an active scoped role binding for assignable active users", () => {
    const binding = createRoleBinding({
      user,
      roleDefinition: auditorRole,
      scopeType: "tenant",
      scopeId: user.tenantId,
      assignedByUserId: "admin_1",
      assignmentReason: "governance_audit_coverage",
    });

    expect(binding.userId).toBe("auditor_1");
    expect(binding.roleKey).toBe("auditor");
    expect(binding.scopeType).toBe("tenant");
    expect(binding.status).toBe("active");
  });

  it("rejects inactive users and non-admin-assignable roles", () => {
    expect(() =>
      createRoleBinding({
        user: { ...user, status: "inactive" },
        roleDefinition: auditorRole,
        scopeType: "tenant",
        scopeId: user.tenantId,
      }),
    ).toThrow("active user");

    expect(() =>
      createRoleBinding({
        user,
        roleDefinition: { ...auditorRole, isAssignableByAdmin: false },
        scopeType: "tenant",
        scopeId: user.tenantId,
      }),
    ).toThrow("not assignable");
  });

  it("creates and revokes scoped delegations", () => {
    const delegation = createDelegation({
      fromUserId: "admin_1",
      toUserId: "reviewer_1",
      scopeType: "portfolio",
      scopeId: "10000000-0000-0000-0000-000000000006",
      permissionKey: "portfolio.read",
      startsAt: "2026-06-30T09:00:00.000Z",
      endsAt: "2026-07-30T09:00:00.000Z",
      reason: "ARCP preparation cover",
      approvedByUserId: "admin_1",
    });

    expect(delegation.status).toBe("active");
    expect(delegation.reason).toBe("ARCP preparation cover");

    const revoked = revokeDelegation(delegation, {
      revokedByUserId: "admin_1",
      revokeReason: "Cover ended",
      revokedAt: "2026-07-01T09:00:00.000Z",
    });

    expect(revoked.status).toBe("revoked");
    expect(revoked.metadata.revokedByUserId).toBe("admin_1");
  });

  it("creates, approves, and revokes support access sessions", () => {
    const session = createSupportAccessSession({
      supportUserId: "support_1",
      targetUserId: "trainee_1",
      reason: "Troubleshoot evidence upload issue",
      ticketReference: "SUP-1002",
      startsAt: "2026-06-30T09:00:00.000Z",
      endsAt: "2026-06-30T12:00:00.000Z",
    });

    expect(session.status).toBe("pending");
    expect(session.readOnly).toBe(true);

    const approved = approveSupportAccessSession(session, {
      approvedByUserId: "admin_1",
      approvedAt: "2026-06-30T09:05:00.000Z",
    });

    expect(approved.status).toBe("active");
    expect(approved.approvedByUserId).toBe("admin_1");

    const revoked = revokeSupportAccessSession(approved, {
      revokedByUserId: "admin_1",
      revokedAt: "2026-06-30T10:00:00.000Z",
    });

    expect(revoked.status).toBe("revoked");
    expect(revoked.metadata.revokedByUserId).toBe("admin_1");
  });

  it("creates and ends cohort memberships", () => {
    const membership = createCohortMembership({
      user,
      cohort,
      portfolioId: "10000000-0000-0000-0000-000000000005",
      joinedAt: "2026-08-01T09:00:00.000Z",
    });

    expect(membership.userId).toBe(user.userId);
    expect(membership.cohortId).toBe(cohort.id);
    expect(membership.programmeId).toBe(cohort.programmeId);
    expect(membership.status).toBe("active");

    const ended = leaveCohortMembership(membership, {
      leftAt: "2026-09-01T09:00:00.000Z",
      reason: "transfer",
    });

    expect(ended.status).toBe("inactive");
    expect(ended.leftAt).toBe("2026-09-01T09:00:00.000Z");
    expect(ended.metadata.leaveReason).toBe("transfer");
  });

  it("summarizes identity governance control coverage", () => {
    const state: Omit<IdentityGovernanceState, "summary"> = {
      userProfiles: [user],
      userIdentifiers: [
        {
          id: "identifier_1",
          userId: user.userId,
          identifierType: "gmc",
          identifierValue: "1234567",
          verifiedAt: "2026-06-30T08:00:00.000Z",
          isPrimary: true,
          status: "active",
          metadata: {},
        },
      ],
      professionalRegistrations: [
        {
          id: "registration_1",
          userId: user.userId,
          profession: "doctor",
          regulator: "GMC",
          registrationNumber: "1234567",
          registrationStatus: "active",
          status: "active",
          metadata: {},
        },
      ],
      programmes: [
        {
          id: cohort.programmeId,
          tenantId: user.tenantId,
          organisationId: "10000000-0000-0000-0000-000000000003",
          name: "Psychiatry Core Training",
          programmeType: "specialty_training",
          status: "active",
          metadata: {},
        },
      ],
      cohorts: [cohort],
      cohortMemberships: [
        {
          id: "membership_1",
          cohortId: cohort.id,
          programmeId: cohort.programmeId,
          userId: user.userId,
          status: "active",
          metadata: {},
        },
      ],
      roleDefinitions: [auditorRole],
      permissionDefinitions: [
        {
          id: "permission_1",
          key: "audit.read",
          resourceType: "audit_event",
          action: "read",
          riskLevel: "high",
          status: "active",
          metadata: {},
        },
      ],
      rolePermissionDefaults: [],
      roleBindings: [
        {
          id: "binding_1",
          userId: user.userId,
          roleDefinitionId: auditorRole.id,
          roleKey: auditorRole.key,
          scopeType: "tenant",
          scopeId: user.tenantId,
          status: "active",
          metadata: {},
        },
      ],
      accessGrants: [],
      accessGrantEvents: [],
      delegations: [],
      supportAccessSessions: [],
    };

    expect(summarizeIdentityGovernance(state)).toMatchObject({
      activeUsers: 1,
      completedProfiles: 1,
      verifiedIdentifiers: 1,
      activeProfessionalRegistrations: 1,
      highRiskPermissions: 1,
      activeRoleBindings: 1,
      programmes: 1,
      cohorts: 1,
      activeCohortMemberships: 1,
    });
  });

  it("builds low-level permission audit drill-downs from identity state", () => {
    const state: IdentityGovernanceState = {
      summary: {
        userProfiles: 1,
        activeUsers: 1,
        completedProfiles: 1,
        verifiedIdentifiers: 0,
        activeProfessionalRegistrations: 0,
        roleDefinitions: 1,
        permissionDefinitions: 3,
        highRiskPermissions: 2,
        rolePermissionDefaults: 1,
        activeRoleBindings: 1,
        activeAccessGrants: 1,
        activeDelegations: 0,
        activeSupportSessions: 0,
        programmes: 1,
        cohorts: 1,
        activeCohortMemberships: 1,
      },
      userProfiles: [user],
      userIdentifiers: [],
      professionalRegistrations: [],
      programmes: [
        {
          id: cohort.programmeId,
          tenantId: user.tenantId,
          organisationId: "10000000-0000-0000-0000-000000000003",
          name: "Psychiatry Core Training",
          programmeType: "specialty_training",
          status: "active",
          metadata: {},
        },
      ],
      cohorts: [cohort],
      cohortMemberships: [
        {
          id: "membership_1",
          cohortId: cohort.id,
          programmeId: cohort.programmeId,
          userId: user.userId,
          status: "active",
          metadata: {},
        },
      ],
      roleDefinitions: [auditorRole],
      permissionDefinitions: [
        {
          id: "permission_export",
          key: "export.audit",
          resourceType: "export",
          action: "audit",
          riskLevel: "restricted",
          status: "active",
          metadata: {},
        },
        {
          id: "permission_portfolio",
          key: "portfolio.read",
          resourceType: "portfolio",
          action: "read",
          riskLevel: "high",
          status: "active",
          metadata: {},
        },
        {
          id: "permission_support",
          key: "support.read_only_session",
          resourceType: "user_profile",
          action: "read",
          riskLevel: "restricted",
          status: "active",
          metadata: {},
        },
      ],
      rolePermissionDefaults: [
        {
          id: "default_1",
          roleDefinitionId: auditorRole.id,
          permissionDefinitionId: "permission_export",
          allowed: true,
          constraints: {},
          status: "active",
          metadata: {},
        },
      ],
      roleBindings: [
        {
          id: "binding_1",
          userId: user.userId,
          roleDefinitionId: auditorRole.id,
          roleKey: auditorRole.key,
          scopeType: "tenant",
          scopeId: user.tenantId,
          status: "active",
          metadata: {},
        },
      ],
      accessGrants: [
        {
          id: "grant_1",
          granteeUserId: user.userId,
          resourceType: "portfolio",
          resourceId: "portfolio_1",
          permissionKey: "portfolio.read",
          grantType: "admin_assignment",
          status: "revoked",
          revokedAt: "2026-06-30T10:00:00.000Z",
          metadata: {},
        },
      ],
      accessGrantEvents: [],
      delegations: [],
      supportAccessSessions: [
        {
          id: "support_1",
          supportUserId: user.userId,
          targetUserId: "trainee_1",
          reason: "Troubleshoot upload",
          startsAt: "2026-06-30T09:00:00.000Z",
          endsAt: "2026-06-30T10:00:00.000Z",
          status: "pending",
          readOnly: true,
          metadata: {},
        },
      ],
    };

    const report = createPermissionAuditReport(state, {
      generatedAt: "2026-06-30T16:59:00.000Z",
    });

    expect(report.summary.allowed).toBeGreaterThanOrEqual(2);
    expect(report.summary.pending).toBe(1);
    expect(report.summary.blocked).toBe(1);
    expect(report.summary.restricted).toBeGreaterThanOrEqual(2);
    expect(report.entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          permissionKey: "export.audit",
          sourceType: "role_binding",
          decision: "allowed",
        }),
        expect.objectContaining({
          permissionKey: "portfolio.read",
          sourceType: "access_grant",
          decision: "blocked",
        }),
        expect.objectContaining({
          permissionKey: "support.read_only_session",
          sourceType: "support_access",
          decision: "pending",
        }),
        expect.objectContaining({
          permissionKey: "programme.membership",
          sourceType: "cohort_membership",
          decision: "allowed",
        }),
      ]),
    );
  });
});
