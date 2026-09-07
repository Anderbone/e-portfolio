# 460 Web Navigation Discoverability Smoke

## Goal

Prevent registered app routes from becoming unreachable through the product hub model.

## Scope

- Add a navigation discoverability smoke that compares registered app routes to exact hub links.
- Keep a small explicit allowlist for app entry aliases and dynamic/detail routes that are reached from page content rather than hub navigation.
- Add missing queue/admin links to the relevant hub models.
- Wire the smoke into `pnpm smoke` and document the guard.

## Validation

- `node scripts/web-navigation-smoke.mjs`
- `pnpm validate`
- `node scripts/plan-status-smoke.mjs`
