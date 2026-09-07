# 562-ai-audit-timestamp-fallback-polish

## Goal

Make AI audit timestamp fallbacks use polished product wording instead of lower-case placeholder text.

## Scope

- Change AI audit and AI read-audit timestamp fallbacks to `No timestamp`.
- Add browser smoke coverage for the fallback wording.
- Update AI Assist knowledge and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/562-ai-audit-timestamp-fallback-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
