# 410 - Admin Retention Page

## Goal
Expose blueprint `Admin > Retention` as a dedicated browser page instead of only embedding retention policies in Admin > Imports.

## Scope
- Add an Admin Retention navigation item and route.
- Reuse existing import admin state to list data retention policies.
- Reuse the existing demo retention policy update action from the dedicated page.
- Show portfolio migration mode beside policy timing details.
- Prove the dedicated page through browser smoke coverage.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
