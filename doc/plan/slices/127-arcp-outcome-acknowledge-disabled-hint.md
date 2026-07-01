# 127 ARCP Outcome Acknowledge Disabled Hint

## Goal

Show a visible hint when `Acknowledge ARCP outcome` is unavailable.

## Scope

- Render a short hint when no outcome has `released` status.
- Keep acknowledgement disablement and API behavior unchanged.
- Add browser smoke coverage for the acknowledged-state hint.

## Out of Scope

- Row-specific acknowledgement actions.
- Backend API changes.
- ARCP outcome generation changes.

## Validation

- `pnpm validate`
