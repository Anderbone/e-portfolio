# 404 - Audit Log Export Runtime

## Goal
Support the blueprint `audit_log` export type as a first-class export job with explicit export permission and audit-event recording.

## Scope
- Add service coverage for requesting audit-log exports against the `audit_log` resource type.
- Add a platform API path to request a demo audit-log export job.
- Persist audit-log export jobs and export audit events through existing runtime and DB-backed export paths.
- Prove audit-log export visibility in API smoke coverage.

## Validation
- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
