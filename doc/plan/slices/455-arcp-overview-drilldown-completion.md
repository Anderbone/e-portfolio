# 455 ARCP Overview Drilldown Completion

## Goal

Render the ARCP overview drilldowns from the shared ARCP hub model so existing reviewer and administration pages remain discoverable without adding more primary sidebar items.

## Scope

- Extend the ARCP hub links with existing ARCP detail, reviewer, preparation, profile prompt, scheduling, assignment, access-window, and appeal routes.
- Reuse the hub model in the ARCP overview footer instead of maintaining a second hardcoded drilldown list.
- Extend browser smoke coverage for the full ARCP overview drilldown set.
- Update plan state and knowledge notes for the user-facing navigation change.

## Validation

- `node scripts/web-smoke.mjs`
- `pnpm validate`
- `node scripts/plan-status-smoke.mjs`
