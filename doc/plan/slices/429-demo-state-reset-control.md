# 429 - Demo State Reset Control

## Goal

Give reviewers a safe way to clear the in-memory demo session after repeated workflow clicks.

## Scope

- Add a small runtime reset helper that mutates existing runtime arrays in place.
- Add a `POST /api/v1/demo/reset` route.
- Add a Demo Guide reset button with visible status.
- Add browser smoke coverage for the reset control.

## Non-Goals

- Do not reset PostgreSQL data.
- Do not rebuild seed data or add a new persistence service.
- Do not add a UI library for one control.

## Validation

- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
