# 400 - Export Job Retry Runtime

## Goal

Allow failed export jobs to be retried back to queued state without stale terminal file/completion metadata.

## Scope

- Add feature service support to retry failed export jobs.
- Clear failed export terminal fields and refresh request time when retrying.
- Persist retried export jobs through existing runtime and DB-backed export job upsert paths.
- Add an API path to retry the latest failed demo export job.
- Prove the retry transition in service, repo, and API smoke coverage.

## Validation

- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
