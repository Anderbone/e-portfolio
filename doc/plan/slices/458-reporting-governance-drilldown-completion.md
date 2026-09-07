# 458 Reporting Governance Drilldown Completion

## Goal

Make existing reporting, governance, operations, AI oversight, auditor, revalidation, and missing-supervision dashboards discoverable from the Reporting hub without expanding the primary sidebar.

## Scope

- Extend the Reporting hub model with existing assessor, college, deanery, operations, AI oversight, auditor, revalidation, and missing-supervision routes.
- Extend browser smoke coverage for the added hub links.
- Update review feedback, state, and reporting knowledge notes.

## Validation

- `node scripts/web-smoke.mjs`
- `pnpm validate`
- `node scripts/plan-status-smoke.mjs`
