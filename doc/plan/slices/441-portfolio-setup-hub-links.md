# 441 - Portfolio Setup Hub Links

## Goal

Make existing portfolio setup pages discoverable from the admin operations hub.

## Scope

- Add existing portfolio type and activity template administration routes to the admin hub model.
- Render the admin hub drilldown links on the Admin operations page.
- Smoke-test that Admin operations exposes the portfolio setup links.

## Non-goals

- No new routes.
- No new navigation component.
- No primary sidebar expansion.

## Validation

- `node scripts/web-routes-smoke.mjs`
- `pnpm validate`
