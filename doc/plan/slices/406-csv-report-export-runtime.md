# 406 - CSV Report Export Runtime

## Goal
Support the blueprint `csv_report` export type as a requestable and completable reporting export with generated CSV artifact metadata.

## Scope
- Add service coverage for requesting CSV report exports with existing portfolio export permission.
- Add platform API paths to request and complete a demo CSV report export.
- Persist CSV report export jobs and generated file artifacts through existing runtime and DB-backed export paths.
- Prove CSV report export request/completion through service, repo, and API smoke coverage.

## Validation
- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
