# 585-ai-model-run-provider-label-polish

## Goal

Make AI model-run metadata readable in AI model-run lists.

## Scope

- Label model provider explicitly.
- Label model name explicitly.
- Label prompt version explicitly.
- Keep telemetry labels intact.
- Update browser smoke assertions, AI Assist knowledge, and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/585-ai-model-run-provider-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
