# 554 Assessment Catalogue Status Label Polish

## Goal

Make assessment catalogue rows explicitly render product-facing assessment type status labels instead of raw stored keys.

## Scope

- Render assessment type `status` through `labelFromKey`.
- Reuse existing form-builder browser smoke coverage for the readable catalogue row.
- Update assessment knowledge and plan records.

## Verification

- `git diff --check -- app/web/src/main.tsx knowledge/e-portfolio/features/assessment.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/554-assessment-catalogue-status-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
