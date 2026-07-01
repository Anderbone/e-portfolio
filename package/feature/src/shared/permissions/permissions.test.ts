import { describe, expect, it } from "vitest";
import { canAccessResource, type AccessGrant, type ScopedRoleBinding } from "./index.js";

const request = {
  userId: "user_1",
  permissionKey: "portfolio.read",
  resourceType: "portfolio" as const,
  resourceId: "11111111-1111-1111-1111-111111111111",
  at: new Date("2026-06-29T12:00:00Z")
};

describe("scoped permissions", () => {
  it("does not grant access solely because a user has an account", () => {
    expect(canAccessResource(request, [], [])).toBe(false);
  });

  it("grants exact resource access through an active grant", () => {
    expect(canAccessResource(request, [], [grant({})])).toBe(true);
  });

  it("rejects expired or revoked grants", () => {
    expect(
      canAccessResource(request, [], [
        grant({ endsAt: new Date("2026-06-28T12:00:00Z") }),
        grant({ revokedAt: new Date("2026-06-28T12:00:00Z") })
      ])
    ).toBe(false);
  });

  it("requires a role permission default before a role binding grants access", () => {
    const binding: ScopedRoleBinding = {
      userId: request.userId,
      roleKey: "clinical_supervisor",
      scopeType: request.resourceType,
      scopeId: request.resourceId,
      status: "active"
    };

    expect(canAccessResource(request, [binding], [])).toBe(false);
    expect(
      canAccessResource(request, [binding], [], [
        { roleKey: binding.roleKey, permissionKey: request.permissionKey, allowed: true }
      ])
    ).toBe(true);
  });
});

function grant(overrides: Partial<AccessGrant>): AccessGrant {
  return {
    granteeUserId: request.userId,
    resourceType: request.resourceType,
    resourceId: request.resourceId,
    permissionKey: request.permissionKey,
    startsAt: new Date("2026-06-28T12:00:00Z"),
    endsAt: new Date("2026-06-30T12:00:00Z"),
    revokedAt: null,
    status: "active",
    ...overrides
  };
}
