# 344 - Organisation Training Sites Departments Runtime

## Goal

Extend organisation governance below the organisation hierarchy so administrators can see and create training sites and departments from the runtime admin surface.

## Scope

- Add blueprint-aligned `training_sites` and `departments` tables to the shared DB schema exports.
- Extend the organisation feature types, summary service, and repo to cover training sites and departments with runtime fallback and DB-backed reads/writes.
- Seed a demo training hospital site and a general adult psychiatry department in the runtime store.
- Add API routes to create a simulation centre training site and liaison psychiatry department, with idempotent existing-row handling and platform events.
- Extend the organisation governance page with training-site and department metrics, lower-level row lists, and create controls.
- Extend OpenAPI metadata, service/repo tests, API smoke, and browser smoke.

## Validation

- `pnpm typecheck`
- `pnpm validate`
