# 393 - Exam Diet Schedule Fields Runtime

## Goal

Carry the blueprint `exam_diets` schedule fields through the compliance feature runtime.

## Scope

- Add optional `opensOn`, `closesOn`, and `resultsReleaseDate` fields to compliance exam diet types.
- Populate demo AKT diet schedule defaults.
- Persist and hydrate the schedule fields in runtime and DB-backed exam admin state.
- Prove the fields in service, repo, and API smoke coverage.

## Validation

- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
