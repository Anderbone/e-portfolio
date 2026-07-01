# 412 - Admin AI Usage And Prompt Pages

## Goal
Expose blueprint `Admin > AI Usage` and `Admin > Prompt Versions` as dedicated browser pages.

## Scope
- Add Admin AI Usage and Prompt Versions navigation items and routes.
- Reuse existing AI governance state for usage ledger, model runs, and AI jobs.
- Reuse existing AI policy governance state for prompt template and model profile details.
- Keep existing AI Governance and AI Policy pages unchanged.
- Prove the dedicated pages through browser smoke coverage.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
