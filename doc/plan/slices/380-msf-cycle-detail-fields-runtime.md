# 380 - MSF Cycle Detail Fields Runtime

## Goal

Carry blueprint MSF cycle detail fields through MSF types, service creation, repository persistence, API responses, and smoke coverage.

## Scope

- Add placement, review period, form template version, opened-by user, opened timestamp, target response count, and lifecycle timestamp fields to `MsfCycle`.
- Normalize target response count so it cannot fall below the minimum response count.
- Extend DB-backed MSF cycle inserts and cycle hydration paths for open cycles and released reports.
- Backfill runtime cycle/report/activity arrays after DB-backed saves for hybrid API flows.
- Populate MSF and patient-feedback cycle context in platform routes.
- Return cycle details from MSF release responses while preserving existing report responses.
- Extend service, repository, and API smoke coverage for MSF cycle detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
