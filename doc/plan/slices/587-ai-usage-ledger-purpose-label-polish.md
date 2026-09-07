# 587-ai-usage-ledger-purpose-label-polish

## Goal

Make AI usage ledger metadata readable in AI usage lists.

## Scope

- Label usage purpose explicitly.
- Label token count explicitly.
- Label billing state and user explicitly.
- Keep estimated cost label intact.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/587-ai-usage-ledger-purpose-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
