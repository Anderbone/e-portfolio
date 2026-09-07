# 437 - Web Route Manifest Parity

## Goal

Keep the web route registry aligned with the routes the app actually renders and links to.

## Scope

- Add the missing product routes to `app/web/src/route-registration.ts`.
- Keep the existing evidence feature route spread.
- Add a small smoke check that catches future manifest drift.

## Non-Goals

- Do not replace the current lightweight route handling.
- Do not add a router dependency.
- Do not change page behavior.

## Validation

- `pnpm validate`
