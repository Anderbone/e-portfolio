# 558-ai-model-profile-label-polish

## Goal

Make AI model profile rows read as product labels instead of seeded provider/model/region keys.

## Scope

- Label the seeded demo AI provider, local data region, and rules-engine model.
- Apply the existing label helper to visible model-name rows in AI governance, AI usage, and prompt-version pages.
- Update smoke coverage and AI Assist knowledge.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/ai-assist.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/558-ai-model-profile-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
