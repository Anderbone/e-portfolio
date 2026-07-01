# 130 ARCP Appeal Disable Submit With Existing Appeal

## Goal

Disable ARCP appeal intent submission once an appeal already exists.

## Scope

- Disable `Submit appeal intent` when the page has any recorded appeal.
- Render a short hint explaining the disabled state.
- Keep appeal creation API behavior unchanged.
- Add browser smoke coverage for the disabled state after appeal creation.

## Out of Scope

- Multiple appeal workflows.
- Backend API changes.
- Appeal edit or withdrawal actions.

## Validation

- `pnpm validate`
