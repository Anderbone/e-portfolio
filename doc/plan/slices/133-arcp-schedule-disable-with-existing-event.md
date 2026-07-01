# 133 ARCP Schedule Disable With Existing Event

## Goal

Disable ARCP event scheduling once an ARCP event already exists.

## Scope

- Disable `Schedule ARCP` when the page has any scheduled event.
- Render a short hint explaining the disabled state.
- Keep scheduling API behavior unchanged.
- Add browser smoke coverage for the disabled state after scheduling.

## Out of Scope

- Event rescheduling.
- Multiple ARCP windows.
- Backend API changes.

## Validation

- `pnpm validate`
