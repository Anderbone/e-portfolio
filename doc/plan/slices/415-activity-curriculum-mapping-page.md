# 415 - Activity Curriculum Mapping Page

## Goal
Expose blueprint `Activity > Curriculum Mappings` as a dedicated browser page.

## Scope
- Add a navigation item and route for activity curriculum mapping rows.
- Reuse the existing verified activity curriculum mapping action and state.
- Render current activity context, mapped curriculum nodes, mapping row status, source, confidence, notes, and verifier metadata.
- Prove the dedicated page through browser smoke coverage and cross-page timeline state.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
