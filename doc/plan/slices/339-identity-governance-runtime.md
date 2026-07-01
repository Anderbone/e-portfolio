# 339 - Identity Governance Runtime

## Goal

Expose the blueprint identity and access-control model as a runtime governance surface rather than leaving it as schema-only infrastructure.

## Scope

- Add identity feature types for user profiles, identifiers, professional registrations, role definitions, permission definitions, role permission defaults, role bindings, access grants, access grant events, delegations, support access sessions, and governance summaries.
- Add service rules for creating scoped role bindings and summarising identity governance coverage.
- Add runtime and DB-backed identity repo reads for the existing identity/access-control tables, plus role-binding persistence.
- Seed representative runtime users, identifiers, professional registrations, role/permission definitions, role defaults, role bindings, access grants, delegation, and support access sessions.
- Add API routes to read identity governance and grant a tenant-scoped auditor role.
- Add an admin Identity governance page with summary metrics, role-binding action, profiles, role bindings, permission defaults, registrations, access grants, delegations, and support access sessions.
- Extend OpenAPI route metadata, route registration, service/repo tests, API smoke, and browser smoke.

## Validation

- `pnpm typecheck`
- `pnpm test -- --run package/feature/src/identity/tests/identity.service.test.ts package/feature/src/identity/tests/identity.repo.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
