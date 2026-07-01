# 396 - Export Job Detail Fields Runtime

## Goal

Carry blueprint `export_jobs` file and lifecycle timestamp fields through the compliance export runtime.

## Scope

- Add export job `fileId`, `requestedAt`, and `completedAt` fields.
- Populate request-time export jobs with a requested timestamp while preserving queued behavior.
- Persist and hydrate file/completion fields in runtime and DB-backed export lists.
- Prove the fields in service, repo, and API smoke coverage.

## Validation

- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
