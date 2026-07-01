# 340 - Identity Delegation Support Access Actions

## Goal

Turn identity delegation and support-access records from read-only governance rows into managed runtime lifecycle controls.

## Scope

- Add identity service helpers to create and revoke delegations, request support access, approve support access, and revoke support access.
- Add runtime and DB-backed repo persistence for delegations and support access sessions.
- Add API routes for delegation creation/revocation and support access request/approval/revocation.
- Add Identity governance page controls with disabled states for active delegations and active or pending support access.
- Extend OpenAPI route metadata, service/repo tests, API smoke, browser smoke, and build state.

## Validation

- `pnpm test`
- `pnpm typecheck`
- `pnpm validate`
