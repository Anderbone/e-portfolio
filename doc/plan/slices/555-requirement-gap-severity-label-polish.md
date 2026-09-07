# 555 Requirement Gap Severity Label Polish

## Goal

Make requirement progress gap rows show product-facing severity labels instead of raw stored keys.

## Scope

- Render requirement gap `severity` through `labelFromKey`.
- Reuse existing requirement-progress browser smoke coverage for the page flow.
- Update curriculum knowledge and plan records.

## Verification

- `git diff --check -- app/web/src/main.tsx knowledge/e-portfolio/features/curriculum.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/555-requirement-gap-severity-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
