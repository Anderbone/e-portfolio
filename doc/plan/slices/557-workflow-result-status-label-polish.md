# 557 Workflow Result Status Label Polish

## Goal

Make workflow result ledger rows show product-facing status labels instead of raw stored keys.

## Scope

- Render workflow result `status` through `labelFromKey`.
- Reuse existing workflow hub browser smoke coverage for readable result rows.
- Update platform knowledge and plan records.

## Verification

- `git diff --check -- app/web/src/main.tsx knowledge/e-portfolio/features/platform.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/557-workflow-result-status-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
