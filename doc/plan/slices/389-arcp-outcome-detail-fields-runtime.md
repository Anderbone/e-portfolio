# 389 - ARCP Outcome Detail Fields Runtime

## Goal

Carry blueprint ARCP outcome detail fields through ARCP types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add outcome id, recommendations, conditions, next review date, extension required, and additional training time to `ArcpOutcome`.
- Populate default outcome detail fields when outcomes are recorded by the service and legacy shortcut paths.
- Persist and hydrate outcome detail fields through runtime and DB-backed ARCP repository adapters.
- Extend service, repository, and API smoke coverage for detailed ARCP outcomes.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
