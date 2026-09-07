# 445 - Supervisor Workload Active Hub

## Goal

Keep Supervisor workload under the Supervisor product hub.

## Scope

- Move `/app/supervisor-workload` from Reporting active-state matching to Supervisor active-state matching.
- Smoke-test that Supervisor workload highlights the Supervisor workspace in the primary sidebar.

## Non-goals

- No route changes.
- No sidebar expansion.
- No dashboard content changes.

## Validation

- `node scripts/web-routes-smoke.mjs`
- `pnpm validate`
