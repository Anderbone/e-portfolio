# 408 - Admin Export Page Full Actions

## Goal
Expose the full Phase 8 export runtime from the Admin > Exports browser page.

## Scope
- Add admin export page actions for portfolio ZIP, CSV report, and audit-log export requests.
- Add admin export page actions to complete queued portfolio PDF, portfolio ZIP, CSV report, and ARCP pack exports.
- Render generated export file artifact metadata in the export job list.
- Keep existing duplicate-request disable behavior per export type.
- Prove the browser page can request and complete the expanded export types through web smoke coverage.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
