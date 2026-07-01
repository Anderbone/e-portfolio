# 402 - Import Validation Lifecycle Runtime

## Goal
Support the blueprint import lifecycle before completed import state: `uploaded -> validating -> ready -> importing -> completed`.

## Scope
- Add feature service support for uploaded import batches, validation start/completion, import start, and import completion.
- Validate imported rows against required mapped fields while preserving raw/mapped provenance and source identifiers.
- Persist staged lifecycle transitions through the existing runtime and DB-backed import save paths.
- Add API paths to upload, validate, and import a staged legacy demo batch.
- Prove the lifecycle through service, repo, and API smoke coverage.

## Validation
- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
