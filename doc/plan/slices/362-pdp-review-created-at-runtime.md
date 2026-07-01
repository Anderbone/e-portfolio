# 362 - PDP Review Created At Runtime

## Goal

Expose the blueprint `pdp_reviews.created_at` timestamp through service creation, persistence, API responses, and the learner PDP review list.

## Scope

- Add `createdAt` to PDP review feature types.
- Stamp created PDP reviews with an ISO creation timestamp.
- Persist and hydrate `created_at` through runtime and DB-backed evidence repository paths.
- Return PDP review creation timestamps from PDP API list/create flows.
- Render PDP review creation timestamps on the learner PDP panel.
- Extend service/repo tests, API smoke, and browser smoke coverage.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
