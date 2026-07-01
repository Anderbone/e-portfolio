# 343 - Organisation Governance Runtime

## Goal

Turn the blueprint tenant/organisation hierarchy and membership tables into a managed runtime governance surface outside identity governance.

## Scope

- Add an organisation feature module with types for organisations, hierarchy edges, memberships, and governance summaries.
- Add service lifecycle rules for creating and ending organisation memberships.
- Add runtime and DB-backed repo reads for organisations, organisation edges, and organisation memberships, plus membership persistence.
- Seed runtime organisation hierarchy and active admin, supervisor, and trainee memberships.
- Add API routes to read organisation governance, add an auditor membership, and end an organisation membership.
- Add an admin Organisation governance page with summary metrics, hierarchy rows, membership rows, and add/end controls.
- Extend route registration, OpenAPI metadata, service/repo tests, API smoke, browser smoke, and build state.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
