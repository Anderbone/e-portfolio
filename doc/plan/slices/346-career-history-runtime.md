# 346 - Career History Runtime

## Goal

Turn the blueprint `career_entries` table into a runtime portfolio career-history surface linked to training posts and placement administration.

## Scope

- Add a `CareerEntry` evidence feature type and service helper for validated career-history entries.
- Extend the evidence repository with runtime fallback and DB-backed list/save adapters for `career_entries`.
- Seed a verified CT1 general adult psychiatry training post and link the seeded placement capacity row to it.
- Add portfolio API routes to list career history and idempotently create a verified liaison psychiatry training post.
- Add a Career history web route/page with summary metrics, entry rows, and create-control disabled state.
- Extend OpenAPI metadata, evidence service/repo tests, API smoke, and browser smoke.

## Validation

- `pnpm typecheck`
- `pnpm validate`
