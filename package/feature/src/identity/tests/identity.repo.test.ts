import { describe, expect, it } from "vitest";
import { createIdentityRepo } from "../repo/index.js";
import {
  createCohortMembership,
  createDelegation,
  createRoleBinding,
  createSupportAccessSession,
  leaveCohortMembership,
} from "../service/index.js";
import type {
  Cohort,
  CohortMembership,
  Programme,
  RoleBinding,
  RoleDefinition,
  UserProfile,
} from "../types/index.js";

const tenantId = "10000000-0000-0000-0000-000000000001";
const user: UserProfile = {
  userId: "auditor_1",
  tenantId,
  fullName: "Audit User",
  displayName: "Audit User",
  primaryEmail: "auditor@example.com",
  timezone: "Europe/London",
  locale: "en-GB",
  status: "active",
  onboardingStatus: "complete",
  metadata: {},
};

const role: RoleDefinition = {
  id: "10000000-0000-0000-0000-000000000081",
  tenantId,
  key: "auditor",
  name: "Auditor",
  isSystemRole: true,
  isAssignableByAdmin: true,
  isAssignableByTrainee: false,
  status: "active",
  metadata: {},
};

const programme: Programme = {
  id: "10000000-0000-0000-0000-000000000004",
  tenantId,
  organisationId: "10000000-0000-0000-0000-000000000003",
  name: "Psychiatry Core Training",
  programmeType: "specialty_training",
  status: "active",
  metadata: {},
};

const cohort: Cohort = {
  id: "10000000-0000-0000-0000-000000000125",
  tenantId,
  programmeId: programme.id,
  name: "CT1 2026 intake",
  status: "active",
  metadata: {},
};

describe("identity repo", () => {
  it("lists runtime governance state with summary metrics", async () => {
    const repo = createIdentityRepo({
      userProfiles: [user],
      userIdentifiers: [],
      professionalRegistrations: [],
      programmes: [programme],
      cohorts: [cohort],
      cohortMemberships: [],
      roleDefinitions: [role],
      permissionDefinitions: [
        {
          id: "10000000-0000-0000-0000-000000000091",
          key: "audit.read",
          resourceType: "audit_event",
          action: "read",
          riskLevel: "high",
          status: "active",
          metadata: {},
        },
      ],
      rolePermissionDefaults: [],
      roleBindings: [],
      accessGrants: [],
      accessGrantEvents: [],
      delegations: [],
      supportAccessSessions: [],
    });

    const state = await repo.listGovernanceState({ tenantId });

    expect(state.userProfiles).toHaveLength(1);
    expect(state.programmes[0].name).toBe("Psychiatry Core Training");
    expect(state.cohorts[0].name).toBe("CT1 2026 intake");
    expect(state.roleDefinitions[0].key).toBe("auditor");
    expect(state.summary.highRiskPermissions).toBe(1);
  });

  it("saves runtime role bindings", async () => {
    const roleBindings: RoleBinding[] = [];
    const repo = createIdentityRepo({
      userProfiles: [user],
      userIdentifiers: [],
      professionalRegistrations: [],
      programmes: [],
      cohorts: [],
      cohortMemberships: [],
      roleDefinitions: [role],
      permissionDefinitions: [],
      rolePermissionDefaults: [],
      roleBindings,
      accessGrants: [],
      accessGrantEvents: [],
      delegations: [],
      supportAccessSessions: [],
    });
    const binding = createRoleBinding({
      user,
      roleDefinition: role,
      scopeType: "tenant",
      scopeId: tenantId,
      assignedByUserId: "admin_1",
    });

    await repo.saveRoleBinding(binding);

    expect(roleBindings).toHaveLength(1);
    expect(
      (await repo.listGovernanceState({ tenantId })).summary.activeRoleBindings,
    ).toBe(1);
  });

  it("saves runtime delegation and support access lifecycle records", async () => {
    const repo = createIdentityRepo({
      userProfiles: [
        user,
        {
          ...user,
          userId: "reviewer_1",
          displayName: "Reviewer User",
          primaryEmail: "reviewer@example.com",
        },
        {
          ...user,
          userId: "support_1",
          displayName: "Support User",
          primaryEmail: "support@example.com",
        },
        {
          ...user,
          userId: "trainee_1",
          displayName: "Trainee User",
          primaryEmail: "trainee@example.com",
        },
      ],
      userIdentifiers: [],
      professionalRegistrations: [],
      programmes: [programme],
      cohorts: [cohort],
      cohortMemberships: [],
      roleDefinitions: [role],
      permissionDefinitions: [],
      rolePermissionDefaults: [],
      roleBindings: [],
      accessGrants: [],
      accessGrantEvents: [],
      delegations: [],
      supportAccessSessions: [],
    });

    await repo.saveDelegation(
      createDelegation({
        fromUserId: "auditor_1",
        toUserId: "reviewer_1",
        scopeType: "portfolio",
        scopeId: "10000000-0000-0000-0000-000000000006",
        permissionKey: "portfolio.read",
        startsAt: "2026-06-30T09:00:00.000Z",
        endsAt: "2026-07-30T09:00:00.000Z",
      }),
    );
    await repo.saveSupportAccessSession(
      createSupportAccessSession({
        supportUserId: "support_1",
        targetUserId: "trainee_1",
        reason: "Troubleshoot evidence upload issue",
        ticketReference: "SUP-1002",
        startsAt: "2026-06-30T09:00:00.000Z",
        endsAt: "2026-06-30T12:00:00.000Z",
      }),
    );

    const state = await repo.listGovernanceState({ tenantId });

    expect(state.delegations).toHaveLength(1);
    expect(state.supportAccessSessions).toHaveLength(1);
    expect(state.summary.activeDelegations).toBe(1);
    expect(state.supportAccessSessions[0].status).toBe("pending");
  });

  it("saves runtime cohort memberships", async () => {
    const cohortMemberships: CohortMembership[] = [];
    const repo = createIdentityRepo({
      userProfiles: [user],
      userIdentifiers: [],
      professionalRegistrations: [],
      programmes: [programme],
      cohorts: [cohort],
      cohortMemberships,
      roleDefinitions: [role],
      permissionDefinitions: [],
      rolePermissionDefaults: [],
      roleBindings: [],
      accessGrants: [],
      accessGrantEvents: [],
      delegations: [],
      supportAccessSessions: [],
    });
    const membership = createCohortMembership({
      user,
      cohort,
      joinedAt: "2026-08-01T09:00:00.000Z",
    });

    await repo.saveCohortMembership(membership);
    await repo.saveCohortMembership(
      leaveCohortMembership(membership, {
        leftAt: "2026-09-01T09:00:00.000Z",
      }),
    );

    const state = await repo.listGovernanceState({ tenantId });

    expect(cohortMemberships).toHaveLength(1);
    expect(state.cohortMemberships[0].status).toBe("inactive");
    expect(state.summary.programmes).toBe(1);
    expect(state.summary.cohorts).toBe(1);
    expect(state.summary.activeCohortMemberships).toBe(0);
  });
});
