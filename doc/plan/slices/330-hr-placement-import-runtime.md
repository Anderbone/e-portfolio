# 330 - HR Placement Import Runtime

## Goal

Add the Phase 10 HR placement import path so rostered placement assignments can be brought into the portfolio with source provenance and data-sharing controls.

## Scope

- Add an HR placement import feature type and service helper that validates placement dates/LTFT values and hashes source references.
- Add runtime and DB-backed repository support for imported HR placements using `placements` and `provenance_records`.
- Seed a stable demo HR integration connection for DB-backed placement sync runs.
- Add API routes for HR data-sharing agreement creation and HR placement import, with active agreement enforcement for placement assignment, dates, and supervisor assignment categories.
- Extend the hospital integration page with HR agreement controls, placement import controls, imported placement rows, and dashboard counts.
- Cover the flow through service/repo/API/browser smoke validation.

## Validation

- `pnpm typecheck`
- `pnpm exec vitest run package/feature/src/integration/tests/integration.service.test.ts package/feature/src/integration/tests/integration.repo.test.ts app/api/src/index.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`

## Notes

- HR placement imports are distinct from teaching attendance evidence; they update placement assignment state rather than creating portfolio activity evidence.
- The import requires an active `hr_to_portfolio` agreement permitting `placement_assignment`, `placement_dates`, and `supervisor_assignment`.
