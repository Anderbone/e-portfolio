# 419 - Requirement Progress Page

## Goal
Expose blueprint `Requirement Progress Snapshots` as a dedicated browser page.

## Scope
- Add a navigation item and route for generated requirement progress snapshots.
- Reuse the existing requirement progress generation action and loaded snapshot state.
- Render active requirement set context, met/unmet/blocking totals, missing items, blocking items, and source metadata.
- Prove the dedicated page through browser smoke coverage and cross-page curriculum coverage summary state.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
