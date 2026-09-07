# 567-ai-redaction-finding-label-polish

## Goal

Make AI redaction finding metadata readable wherever it is listed.

## Scope

- Label the suggested replacement value explicitly.
- Label the related activity identifier explicitly.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/567-ai-redaction-finding-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
