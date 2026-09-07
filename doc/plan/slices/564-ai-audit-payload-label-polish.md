# 564-ai-audit-payload-label-polish

## Goal

Make AI audit payload summaries read like product copy instead of field-name text.

## Scope

- Change AI audit payload rows from `Payload Before ... · After ...` to explicit before/after payload labels.
- Update browser smoke assertions.
- Update AI Assist knowledge and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/564-ai-audit-payload-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
