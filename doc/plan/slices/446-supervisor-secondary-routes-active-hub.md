# 446 - Supervisor Secondary Routes Active Hub

## Goal

Keep registered Supervisor secondary routes under the Supervisor product hub.

## Scope

- Match `/app/supervisor/*` paths in the Supervisor workspace active-state rule.
- Preserve `/app/supervisor-workload` as a Supervisor route.
- Smoke-test that `/app/supervisor/reports` highlights Supervisor workspace.

## Non-goals

- No route changes.
- No sidebar expansion.
- No page content changes.

## Validation

- `node scripts/web-routes-smoke.mjs`
- `pnpm validate`
