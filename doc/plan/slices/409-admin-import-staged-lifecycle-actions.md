# 409 - Admin Import Staged Lifecycle Actions

## Goal
Expose the staged legacy import lifecycle from the Admin > Imports browser page.

## Scope
- Add browser actions for demo import mapping template update.
- Add browser actions for staged legacy upload, validation, import completion, and rollback.
- Keep existing one-shot import, failed-row, retention, and read-only migration actions.
- Render status-aware disabled states for staged import actions.
- Prove the browser page can run rollback and staged import lifecycle through web smoke coverage.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
