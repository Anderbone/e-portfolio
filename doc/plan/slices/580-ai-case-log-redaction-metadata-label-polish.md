# 580-ai-case-log-redaction-metadata-label-polish

## Goal

Make AI case log de-identification metadata readable in the AI governance page.

## Scope

- Label redaction action count explicitly.
- Label the case log source explicitly.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/580-ai-case-log-redaction-metadata-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
