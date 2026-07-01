# 397 - Export Job Completion Runtime

## Goal

Allow queued export jobs to complete with generated file metadata while preserving export audit provenance.

## Scope

- Broaden export job status beyond queued to support completed jobs.
- Add feature service support to complete queued export jobs with a file id and completion timestamp.
- Persist completed export jobs through the existing `export_jobs` table when a database is configured, with runtime fallback storage.
- Add an API path to complete the latest queued demo export job.
- Prove the transition in service, repo, and API smoke coverage.

## Validation

- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
