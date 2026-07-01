# 342 - Identity Permission Audit Drilldown

## Goal

Add low-level identity permission audit drill-downs so administrators can see why a user currently has, is waiting on, or is blocked from a permission.

## Scope

- Add identity permission audit report and entry types.
- Add a service-derived audit report from role bindings/defaults, explicit access grants, delegations, support access sessions, and cohort memberships.
- Add an API endpoint for `/api/v1/identity/permission-audit`.
- Load and refresh permission audit data on the Identity governance page.
- Render audit summary metrics and evidence rows for each permission decision source.
- Extend OpenAPI metadata, service tests, API smoke, browser smoke, and build state.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
