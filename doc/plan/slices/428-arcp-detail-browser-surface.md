# 428 - ARCP Detail Browser Surface

## Goal

Expose the detailed ARCP review lifecycle in the browser so reviewers can inspect event, assignment, access, preparation, package, outcome, note, appeal, and action-item state together.

## Scope

- Add a read-only ARCP detail browser route composed from existing runtime state.
- Link the ARCP overview dashboard to the detail surface.
- Render ARCP events, reviewer assignments, access windows, preparation checks, frozen package detail, outcome form state, outcomes, notes, appeals, and action items with stable test IDs.
- Add browser smoke coverage after the existing ARCP workflow creates the relevant review state.

## Non-Goals

- Do not add new tables.
- Do not add a new ARCP API unless the existing state cannot support the browser surface.
- Do not change ARCP workflow actions or permissions.

## Validation

- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
