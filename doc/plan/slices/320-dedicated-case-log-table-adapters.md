# 320 Dedicated Case Log Table Adapters

## Goal

Move structured case-log persistence from activity JSON-only storage into dedicated database tables that match the blueprint case-log model.

## Scope

- Add `case_logs` and `case_log_safety_checks` to the Drizzle schema and generated migration set.
- Add `case_logs` and `case_log_safety_checks` to the phase-three schema export coverage.
- Upsert a structured `case_logs` row whenever a DB-backed case-log activity is saved.
- Hydrate DB-backed case-log activity bodies from the joined `case_logs` row.
- Link saved case-log safety checks to the dedicated `case_logs.id` when available while preserving the existing activity-id API.
- Seed the demo case-log activity with a matching structured `case_logs` row.
- Cover the DB-backed repository adapter with a mocked pool test.

## Non-goals

- Changing the trainee case-log UI fields.
- Migrating historical production data.
- Replacing activity JSON body storage for non-case-log activities.

## Validation

- `pnpm typecheck`
- `pnpm test package/feature/src/evidence/tests/evidence.repo.test.ts package/feature/src/evidence/tests/evidence.service.test.ts package/db/src/schema.test.ts package/db/src/seed.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/db-smoke.mjs`
- `pnpm validate`
