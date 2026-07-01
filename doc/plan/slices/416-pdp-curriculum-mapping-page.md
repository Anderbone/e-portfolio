# 416 - PDP Curriculum Mapping Page

## Goal
Expose blueprint `PDP > Curriculum Mappings` as a dedicated browser page.

## Scope
- Add a navigation item and route for PDP curriculum mapping rows.
- Reuse the existing PDP curriculum mapping action and loaded PDP mapping state.
- Render current PDP goal context, curriculum nodes, mapping row status, mapped user, and source metadata.
- Prove the dedicated page through browser smoke coverage and cross-page PDP summary state.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
