# 568-ai-model-run-telemetry-label-polish

## Goal

Make AI model-run telemetry readable across AI governance and usage pages.

## Scope

- Label input and output token counts explicitly.
- Label estimated cost explicitly.
- Use title-case latency wording.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/568-ai-model-run-telemetry-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
