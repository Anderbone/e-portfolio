# 443 - ARCP Overview Drilldown Links

## Goal

Make existing ARCP detail and administration pages discoverable from the ARCP overview workspace.

## Scope

- Add ARCP drilldown links to the existing ARCP overview dashboard footer.
- Link to existing detail, reviewer notes, preparation checks, schedule, assignments, and access-window pages.
- Smoke-test representative drilldown links from the ARCP overview.

## Non-goals

- No new routes.
- No new ARCP workflow.
- No primary sidebar expansion.

## Validation

- `node scripts/web-routes-smoke.mjs`
- `pnpm validate`
