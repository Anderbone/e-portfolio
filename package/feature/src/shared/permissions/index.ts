export type ScopeType =
  | "tenant"
  | "organisation"
  | "programme"
  | "cohort"
  | "portfolio"
  | "placement"
  | "review_period"
  | "activity"
  | "form_submission"
  | "assessment_request"
  | "msf_cycle"
  | "arcp_event"
  | "integration_connection";

export type ScopedRoleBinding = {
  userId: string;
  roleKey: string;
  scopeType: ScopeType;
  scopeId: string;
  startsAt?: Date | null;
  endsAt?: Date | null;
  status: string;
};

export type AccessGrant = {
  granteeUserId: string;
  resourceType: ScopeType;
  resourceId: string;
  permissionKey: string;
  startsAt?: Date | null;
  endsAt?: Date | null;
  revokedAt?: Date | null;
  status: string;
};

export type RolePermission = {
  roleKey: string;
  permissionKey: string;
  allowed: boolean;
};

export type PermissionRequest = {
  userId: string;
  permissionKey: string;
  resourceType: ScopeType;
  resourceId: string;
  at?: Date;
};

export function canAccessResource(
  request: PermissionRequest,
  bindings: readonly ScopedRoleBinding[],
  grants: readonly AccessGrant[],
  rolePermissions: readonly RolePermission[] = []
) {
  const at = request.at ?? new Date();

  return (
    grants.some((grant) => grantMatches(request, grant, at)) ||
    bindings.some((binding) => bindingMatches(request, binding, rolePermissions, at))
  );
}

function grantMatches(request: PermissionRequest, grant: AccessGrant, at: Date) {
  return (
    grant.granteeUserId === request.userId &&
    grant.resourceType === request.resourceType &&
    grant.resourceId === request.resourceId &&
    grant.permissionKey === request.permissionKey &&
    grant.status === "active" &&
    grant.revokedAt == null &&
    isInWindow(at, grant.startsAt, grant.endsAt)
  );
}

function bindingMatches(
  request: PermissionRequest,
  binding: ScopedRoleBinding,
  rolePermissions: readonly RolePermission[],
  at: Date
) {
  return (
    binding.userId === request.userId &&
    binding.scopeType === request.resourceType &&
    binding.scopeId === request.resourceId &&
    binding.status === "active" &&
    rolePermissions.some(
      (rolePermission) =>
        rolePermission.roleKey === binding.roleKey &&
        rolePermission.permissionKey === request.permissionKey &&
        rolePermission.allowed
    ) &&
    isInWindow(at, binding.startsAt, binding.endsAt)
  );
}

function isInWindow(at: Date, startsAt?: Date | null, endsAt?: Date | null) {
  return (startsAt == null || startsAt <= at) && (endsAt == null || endsAt > at);
}
