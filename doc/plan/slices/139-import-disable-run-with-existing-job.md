# 139 Import Disable Run With Existing Job

## Goal

Disable import execution once an import batch already exists.

## Scope

- Disable `Run legacy import` when the page has any import batch.
- Render a short hint explaining the disabled state.
- Keep import API behavior unchanged.
- Add browser smoke coverage for the disabled state after import execution.

## Out of Scope

- Import job retry.
- Import template management.
- Backend API changes.

## Validation

- `pnpm validate`
