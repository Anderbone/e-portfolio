# 461 Shared Dashboard Metric Polish

## Goal

Make the shared governance dashboard surface feel like a finished operational dashboard instead of a generic ordered list.

## Scope

- Render shared `GovernanceDashboard` rows through a dedicated metric-list class.
- Add responsive KPI tile styling using the existing local UI token system.
- Preserve existing dashboard DOM semantics and smoke locators.
- Update review feedback, state, and codebase knowledge for the shared UI convention.

## Validation

- `node scripts/web-smoke.mjs`
- `pnpm validate`
- `node scripts/plan-status-smoke.mjs`
