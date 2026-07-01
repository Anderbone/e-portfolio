# 422 - Demo Navigation Polish

## Goal

Make the runnable demo easier to scan without hiding any of the existing deep routes.

## Scope

- Add visible sidebar section labels for review path, portfolio workflows, reporting, operations, role workspaces, administration, governance, and dashboards.
- Give the Demo Guide link a primary treatment so reviewers know where to start.
- Keep all existing link names and routes stable.
- Extend browser smoke coverage for the sidebar section labels.

## Validation

- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
