# 355 - Coverage Snapshot Runtime

## Goal

Expose blueprint `coverage_snapshots` as a runtime feature so generated curriculum coverage can be saved, listed, and reviewed instead of only calculated transiently from activities.

## Scope

- Add a persisted coverage snapshot feature type and service creation helper.
- Persist and hydrate coverage snapshots through runtime and DB-backed evidence repository paths.
- Add portfolio coverage snapshot list/create API routes.
- Render a coverage snapshot action and saved snapshot history on the curriculum coverage page.
- Extend OpenAPI metadata, service/repo tests, API smoke, and browser smoke for generated coverage snapshots.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
