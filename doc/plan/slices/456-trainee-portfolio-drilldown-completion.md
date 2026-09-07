# 456 Trainee Portfolio Drilldown Completion

## Goal

Make existing trainee portfolio workflow pages discoverable from the trainee portfolio workspace without adding more primary sidebar items.

## Scope

- Extend the trainee navigation hub with existing setup, PDP mapping, assessment mapping, MSF, ARCP, compliance, training-time, imported-case, activity mapping/revision/AI, and workflow routes.
- Render the portfolio drilldown panel from the trainee hub model instead of a hardcoded setup-only list.
- Extend browser smoke coverage for representative portfolio drilldown links.
- Update plan state and knowledge notes for the navigation change.

## Validation

- `node scripts/web-smoke.mjs`
- `pnpm validate`
- `node scripts/plan-status-smoke.mjs`
