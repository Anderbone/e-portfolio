# 556 AI Prompt Purpose Label Polish

## Goal

Make AI prompt template rows show product-facing purpose labels instead of raw stored keys.

## Scope

- Add the shared `mapping` label.
- Render AI prompt template `purpose` through `labelFromKey`.
- Add browser smoke coverage for the readable AI prompt purpose row.
- Update AI knowledge and plan records.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/556-ai-prompt-purpose-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
