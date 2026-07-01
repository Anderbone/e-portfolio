# 417 - Form Curriculum Mapping Page

## Goal
Expose blueprint `Form Submission > Curriculum Mappings` as a dedicated browser page.

## Scope
- Add a navigation item and route for form curriculum mapping rows.
- Reuse the existing form submission curriculum mapping action and loaded assessment mapping state.
- Render submitted assessment/form context, curriculum node, mapping status, mapped user, and source metadata.
- Prove the dedicated page through browser smoke coverage and cross-page assessment summary state.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
