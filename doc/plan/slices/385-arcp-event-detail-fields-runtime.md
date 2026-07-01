# 385 - ARCP Event Detail Fields Runtime

## Goal

Carry blueprint ARCP event detail fields through ARCP types, service scheduling, repository persistence, API responses, and smoke coverage.

## Scope

- Add tenant, programme, organisation, review-period, ARCP type, scheduled-by, and scheduled-at fields to `ArcpEvent`.
- Populate those fields in `scheduleArcp`, defaulting from the portfolio and caller context.
- Persist and hydrate event detail fields through DB-backed ARCP event adapters.
- Pass review-period and scheduler context through ARCP scheduling API paths.
- Extend service and API smoke coverage for ARCP event detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
