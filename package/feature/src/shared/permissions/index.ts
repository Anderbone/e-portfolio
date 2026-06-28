export type Role = "owner" | "assessor" | "reviewer" | "admin";

export function hasRole(roles: readonly Role[], role: Role) {
  return roles.includes(role);
}
