# 399 - Export Job Failure Runtime

## Goal

Allow queued export jobs to fail with a terminal timestamp.

## Scope

- Broaden export job status to include failed jobs.
- Add feature service support to mark queued export jobs failed.
- Persist failed export jobs through existing runtime and DB-backed export job upsert paths.
- Add an API path to fail the latest queued demo export job.
- Prove the failure transition in service, repo, and API smoke coverage.

## Validation

- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
