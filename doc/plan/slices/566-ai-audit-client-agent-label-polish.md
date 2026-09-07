# 566-ai-audit-client-agent-label-polish

## Goal

Make AI audit client metadata labels explicit.

## Scope

- Change AI audit/read-audit `Client` labels to `Client IP`.
- Change AI audit `Agent` labels to `User agent`.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/566-ai-audit-client-agent-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
