# 563-ai-audit-reason-fallback-polish

## Goal

Make AI read-audit reason fallbacks use polished product wording instead of lower-case placeholder text.

## Scope

- Change the AI read-audit missing-reason fallback to `No reason`.
- Add browser smoke coverage against the lower-case placeholder.
- Update AI Assist knowledge and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/563-ai-audit-reason-fallback-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
