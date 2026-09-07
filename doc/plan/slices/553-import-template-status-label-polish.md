# 553 Import Template Status Label Polish

## Goal

Make admin import mapping template rows use product-facing status labels instead of raw stored keys.

## Scope

- Render import mapping template `status` through `labelFromKey`.
- Reuse existing admin imports browser smoke coverage for readable template status.
- Update compliance knowledge and plan records.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/compliance.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/553-import-template-status-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
