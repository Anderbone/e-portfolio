# 398 - Export File Artifact Runtime

## Goal

Persist generated export file metadata before linking completed export jobs to `files`.

## Scope

- Add export file artifact metadata to compliance export types.
- Create service support for generated export file artifacts with filename, MIME type, size, hash, storage key, and creator metadata.
- Persist/hydrate export file artifacts through DB-backed export job save/list paths while preserving runtime fallback storage.
- Complete the demo export with generated file metadata through the platform API.
- Prove the file artifact in service, repo, and API smoke coverage.

## Validation

- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
