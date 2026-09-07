# 559-ai-prompt-key-label-polish

## Goal

Make AI prompt template rows show a readable prompt label instead of the seeded `evidence-mapping` key.

## Scope

- Add a product label for the seeded evidence-mapping prompt key.
- Use the existing label helper in AI policy and prompt-version prompt rows.
- Update smoke coverage and AI Assist knowledge.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/559-ai-prompt-key-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
