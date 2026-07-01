# 316 Supervisor Relationship Attestation Authorization

## Goal

Enforce the blueprint rule that supervisor access and attestation depend on an active accepted supervisor relationship with valid relationship dates.

## Scope

- Add a `SupervisorRelationship` supervision feature type.
- Add feature-service helpers for creating relationships and checking active supervisor access.
- Add runtime and optional SQL-backed supervision repository relationship list/save support.
- Seed the demo runtime with an active educational supervisor relationship.
- Require an active supervisor relationship before case-log supervisor attestation.
- Cover accepted, nominated, ended, out-of-date, and missing relationship cases with tests/smoke coverage.

## Non-goals

- Full supervisor nomination UI.
- Relationship event timeline.
- Ended-supervisor authored-form access policy.

## Validation

- `pnpm typecheck`
- `pnpm --filter @eportfolio/feature test -- supervision evidence`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm build`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
