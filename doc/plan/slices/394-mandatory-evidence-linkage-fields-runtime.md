# 394 - Mandatory Evidence Linkage Fields Runtime

## Goal

Carry blueprint linkage fields for mandatory evidence definitions and certification records through the compliance feature runtime.

## Scope

- Add optional `programmeVersionId` and `requirementRuleId` to mandatory evidence items.
- Add optional `activityId` to certification records.
- Populate demo/default certificate linkage values.
- Persist and hydrate the linkage fields in runtime and DB-backed mandatory evidence admin state.
- Prove the fields in service, repo, and API smoke coverage.

## Validation

- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
