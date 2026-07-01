# 418 - Coverage Snapshots Page

## Goal
Expose blueprint `Coverage Snapshots` as a dedicated browser page.

## Scope
- Add a navigation item and route for generated coverage snapshots.
- Reuse the existing coverage snapshot generation action and loaded snapshot state.
- Render portfolio coverage summary, generated snapshot metadata, mapped activity counts, mapped curriculum node counts, and source metadata.
- Prove the dedicated page through browser smoke coverage and cross-page curriculum coverage summary state.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
