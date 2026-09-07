# 561-ai-audit-resource-label-polish

## Goal

Make AI audit rows identify resource identifiers clearly instead of using the vague `Resource` prefix.

## Scope

- Change AI audit and AI read-audit resource rows to `Resource ID`.
- Update browser smoke assertions.
- Update AI Assist knowledge and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/561-ai-audit-resource-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
