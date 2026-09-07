# 447 - Admin Integrations Hub Route

## Goal

Make the registered admin integrations route land on the Integrations hub.

## Scope

- Render `/app/admin/integrations` with the existing Integrations hub page.
- Classify `/app/admin/integrations` under the Integrations primary hub.
- Link the route from the Integrations hub and smoke-test the active sidebar state.

## Non-goals

- No new route.
- No new integration page component.
- No sidebar expansion.

## Validation

- `node scripts/web-routes-smoke.mjs`
- `pnpm validate`
