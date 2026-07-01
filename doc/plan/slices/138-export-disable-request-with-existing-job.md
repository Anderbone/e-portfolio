# 138 Export Disable Request With Existing Job

## Goal

Disable portfolio export requests once an export job already exists.

## Scope

- Disable `Request portfolio export` when the page has any export job.
- Render a short hint explaining the disabled state.
- Keep export request API behavior unchanged.
- Add browser smoke coverage for the disabled state after export request.

## Out of Scope

- Export job retry.
- Multiple export formats.
- Backend API changes.

## Validation

- `pnpm validate`
