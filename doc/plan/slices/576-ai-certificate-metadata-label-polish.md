# 576-ai-certificate-metadata-label-polish

## Goal

Make AI certificate extraction metadata readable in the AI governance page.

## Scope

- Label certificate provider explicitly.
- Label expiry date explicitly.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/576-ai-certificate-metadata-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
