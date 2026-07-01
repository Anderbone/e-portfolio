# 407 - ARCP Pack Export Completion Runtime

## Goal
Complete queued `arcp_pack` export jobs with generated artifact metadata for frozen ARCP evidence package exports.

## Scope
- Add platform API support to complete a queued demo ARCP pack export.
- Generate ARCP pack artifact metadata through the existing export file artifact helper.
- Persist completed ARCP pack jobs and file metadata through the runtime and DB-backed export paths.
- Keep existing ARCP pack failure/retry coverage by requesting a fresh ARCP pack job after completion.
- Prove ARCP pack export completion through repo and API smoke coverage.

## Validation
- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
