# 584-ai-job-status-label-polish

## Goal

Make AI job metadata readable in AI job lists.

## Scope

- Label job purpose explicitly.
- Label job status explicitly.
- Keep resource and requester labels intact.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/584-ai-job-status-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
