# 414 - Activity Revision History Page

## Goal
Expose blueprint `Activity > Revision History` as a dedicated browser page.

## Scope
- Add a navigation item and route for activity revision history.
- Reuse the existing activity admin-correction action and revision state.
- Render current activity context, revision count, latest change type, before/after summary, change reason, changer, and timestamp.
- Prove the dedicated page through browser smoke coverage.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
