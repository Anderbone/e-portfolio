# 329 - LMS Attendance Import Runtime

## Goal

Add the Phase 10 LMS attendance import path so linked-system teaching attendance can become portfolio evidence with source provenance.

## Scope

- Add an LMS attendance import feature type and service helper that hashes source references and creates submitted `teaching_attendance` activity evidence.
- Add runtime and DB-backed repository support for LMS attendance imports using `teaching_sessions`, `teaching_attendance`, `activities`, and `provenance_records`.
- Seed a stable demo LMS integration connection for DB-backed sync runs.
- Add API routes for LMS data-sharing agreement creation and LMS attendance import, with active agreement enforcement for `teaching_attendance`, `session_metadata`, and `attendance_status`.
- Extend the integration page with LMS agreement controls, attendance import controls, and imported attendance rows.
- Cover the flow through service/repo/API/browser smoke validation.

## Validation

- `pnpm typecheck`
- `pnpm exec vitest run package/feature/src/integration/tests/integration.service.test.ts package/feature/src/integration/tests/integration.repo.test.ts app/api/src/index.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`

## Notes

- LMS attendance imports are separate from training-time adjustments; they represent source-system teaching attendance evidence with provenance.
- Hospital import UI now checks for an EHR agreement permitting the required case-transfer categories, not merely any active data-sharing agreement.
