# 588-ai-evidence-summary-status-label-polish

## Goal

Make AI evidence summary status metadata readable in the AI governance page.

## Scope

- Label evidence summary type explicitly.
- Label evidence summary status explicitly.
- Keep citation and source labels intact.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/588-ai-evidence-summary-status-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
