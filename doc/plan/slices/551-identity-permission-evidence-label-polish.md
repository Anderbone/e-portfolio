# 551 Identity Permission Evidence Label Polish

## Goal

Make the identity governance permission audit evidence readable by replacing raw camelCase and `key=value` tokens with product-facing labels.

## Scope

- Format permission audit evidence tokens in the identity governance page.
- Add browser smoke coverage for a readable role-binding evidence label.
- Update identity knowledge and plan state records.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/identity.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/551-identity-permission-evidence-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
