# 411 - Admin Migration Page

## Goal
Expose blueprint `Admin > Migration` as a dedicated browser page instead of only embedding migration mode inside Admin > Imports.

## Scope
- Add an Admin Migration navigation item and route.
- Reuse existing import admin state to show portfolio migration mode, import batches, and import rows.
- Reuse the existing read-only migration action from the dedicated page.
- Keep Admin Imports reflecting read-only migration state after the dedicated action.
- Prove the dedicated page and cross-page state through browser smoke coverage.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
