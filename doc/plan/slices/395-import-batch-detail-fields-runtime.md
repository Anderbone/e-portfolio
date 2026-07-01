# 395 - Import Batch Detail Fields Runtime

## Goal

Carry blueprint `import_batches` file/template linkage fields through the compliance import runtime.

## Scope

- Add optional `uploadedFileId` and `mappingTemplateId` to import batches.
- Populate demo import batches with stable uploaded-file and mapping-template IDs.
- Persist and hydrate those fields in runtime and DB-backed import admin state.
- Prove the fields in service, repo, and API smoke coverage.

## Validation

- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
