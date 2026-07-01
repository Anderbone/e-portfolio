# 352 - Activity Revision History Runtime

## Goal

Expose blueprint activity revision history through the evidence runtime so activity corrections have auditable before/after snapshots.

## Scope

- Add the `ActivityRevision` feature type and service creation helper.
- Persist and hydrate revisions through runtime and DB-backed evidence repository paths.
- Add evidence API routes to list activity revisions and record an admin correction revision.
- Render revision counts/latest revision metadata in the trainee portfolio timeline.
- Add a timeline action that records a correction and updates local activity/revision state.
- Extend OpenAPI metadata, service/repo tests, API smoke, and browser smoke for revision history.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
