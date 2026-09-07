# 560-ai-suggestion-edit-label-polish

## Goal

Make edited AI suggestion detail rows use product-style lifecycle wording instead of a lower-case literal.

## Scope

- Route the edited suggestion marker through the existing label helper.
- Add browser smoke coverage for the edited marker.
- Update AI Assist knowledge and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/560-ai-suggestion-edit-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
