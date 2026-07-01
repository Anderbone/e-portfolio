# 357 - Requirement Progress Snapshot Runtime

## Goal

Expose blueprint `requirement_progress_snapshots` as a runtime feature so portfolio requirement progress can be generated, saved, and reviewed from current submitted portfolio evidence.

## Scope

- Add requirement set/rule/snapshot feature types in the curriculum feature.
- Add a requirement progress snapshot service helper built on the existing requirement rule evaluator.
- Persist and hydrate requirement sets, rules, and progress snapshots through runtime and DB-backed curriculum repository paths.
- Add portfolio requirement progress snapshot list/create API routes.
- Render requirement progress generation and saved snapshot history on the curriculum coverage page.
- Extend OpenAPI metadata, service/repo tests, API smoke, and browser smoke for requirement progress snapshots.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
