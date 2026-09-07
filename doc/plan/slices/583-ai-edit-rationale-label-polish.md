# 583-ai-edit-rationale-label-polish

## Goal

Make AI suggestion edit metadata readable in the AI governance page.

## Scope

- Label edit state explicitly.
- Label edit rationale explicitly.
- Label original summary text explicitly.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/583-ai-edit-rationale-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
