# 444 - Supervisor Dashboard Drilldown Links

## Goal

Make existing supervisor workflow pages discoverable from the Supervisor dashboard.

## Scope

- Add supervisor drilldown links to the existing Supervisor dashboard footer.
- Link to the queue, supervision, supervision detail, and workload pages.
- Smoke-test representative drilldown links from the Supervisor dashboard.

## Non-goals

- No new routes.
- No new supervisor workflow.
- No primary sidebar expansion.

## Validation

- `node scripts/web-routes-smoke.mjs`
- `pnpm validate`
