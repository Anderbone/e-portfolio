# 341 - Identity Programme Cohort Membership Runtime

## Goal

Expose programme and cohort membership as managed identity-governance state because effective permissions depend on programme/cohort membership, not only role bindings and grants.

## Scope

- Add identity feature types for programmes, cohorts, and cohort memberships.
- Add service rules for creating and ending cohort memberships.
- Add runtime and DB-backed identity repo reads for programmes, cohorts, and cohort memberships, plus membership persistence.
- Seed a runtime active programme, cohort, and trainee cohort membership.
- Add API routes to add the demo trainee to the active cohort and end a cohort membership.
- Extend the Identity governance page with programme/cohort metrics, membership rows, and add/end controls.
- Extend OpenAPI route metadata, service/repo tests, API smoke, browser smoke, and build state.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
