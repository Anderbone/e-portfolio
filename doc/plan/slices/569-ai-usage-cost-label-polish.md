# 569-ai-usage-cost-label-polish

## Goal

Make AI usage ledger cost values readable across AI governance and usage pages.

## Scope

- Label usage ledger estimated cost values explicitly.
- Keep billing state and user labels unchanged.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/569-ai-usage-cost-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
