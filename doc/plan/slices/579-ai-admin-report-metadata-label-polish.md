# 579-ai-admin-report-metadata-label-polish

## Goal

Make AI admin report metadata readable in the AI governance page.

## Scope

- Label query plan step count explicitly.
- Label the admin report source explicitly.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/579-ai-admin-report-metadata-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
