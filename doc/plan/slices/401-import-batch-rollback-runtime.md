# 401 - Import Batch Rollback Runtime

## Goal

Allow completed import batches to be rolled back using the blueprint `rolled_back` status.

## Scope

- Add feature service support to roll back completed import batches.
- Mark imported rows as rolled back while preserving raw/mapped provenance.
- Persist rolled-back batch and row state through existing runtime and DB-backed import save paths.
- Add an API path to roll back the latest completed demo import batch.
- Prove the rollback transition in service, repo, and API smoke coverage.

## Validation

- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
