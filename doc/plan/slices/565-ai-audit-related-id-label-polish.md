# 565-ai-audit-related-id-label-polish

## Goal

Make AI audit related identifier rows explicit and consistent with `Resource ID`.

## Scope

- Change AI audit portfolio, organisation, and request labels to `Portfolio ID`, `Organisation ID`, and `Request ID`.
- Change AI read-audit portfolio labels to `Portfolio ID`.
- Update browser smoke assertions.
- Update AI Assist knowledge and review feedback.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/565-ai-audit-related-id-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
