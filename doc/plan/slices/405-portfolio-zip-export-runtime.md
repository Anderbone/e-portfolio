# 405 - Portfolio ZIP Export Runtime

## Goal
Support the blueprint `portfolio_zip` export type as a requestable and completable portfolio export with generated ZIP artifact metadata.

## Scope
- Add service coverage for requesting portfolio ZIP exports with existing portfolio export permission.
- Add platform API paths to request and complete a demo portfolio ZIP export.
- Persist ZIP export jobs and generated file artifacts through existing runtime and DB-backed export paths.
- Prove portfolio ZIP export request/completion through service, repo, and API smoke coverage.

## Validation
- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
