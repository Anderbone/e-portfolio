# 448 - Governance Dashboards Reporting Hub

## Goal

Keep governance and auditor dashboards under the Reporting product hub.

## Scope

- Classify college governance, deanery training, auditor dashboard, and revalidation dashboard routes under Reporting.
- Smoke-test representative governance dashboard routes for Reporting sidebar state.

## Non-goals

- No route changes.
- No dashboard content changes.
- No sidebar expansion.

## Validation

- `node scripts/web-routes-smoke.mjs`
- `pnpm validate`
