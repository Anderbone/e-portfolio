# 387 - ARCP Access Window Permissions Runtime

## Goal

Carry blueprint ARCP access-window permission JSON through ARCP types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add permission JSON to `ArcpAccessWindow`.
- Populate default reviewer permissions when access windows are created.
- Persist and hydrate permissions through runtime and DB-backed ARCP repository adapters.
- Allow ARCP access-window API callers to pass permission JSON.
- Extend service, repository, and API smoke coverage for access-window permissions.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
