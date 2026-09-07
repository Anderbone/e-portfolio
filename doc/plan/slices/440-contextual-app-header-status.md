# 440 - Contextual App Header Status

## Goal

Make the app shell status text follow the active product hub while keeping portfolio coverage visible on trainee portfolio pages.

## Scope

- Derive the top-right app shell status from the same primary hub model used by the header title.
- Keep trainee portfolio and fallback routes on the existing portfolio coverage label.
- Extend browser smoke coverage for hub-specific status text and the existing trainee coverage status.

## Non-goals

- No new status component.
- No route registration changes.
- No data model or API changes.

## Validation

- `node scripts/web-routes-smoke.mjs`
- `pnpm validate`
