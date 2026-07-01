# 129 ARCP Outcome Acknowledge Target Hint

## Goal

Show which released ARCP outcome the acknowledgement action will apply to.

## Scope

- Render a short target hint when a released outcome is waiting for acknowledgement.
- Reuse the existing outcome list data.
- Keep acknowledgement API behavior unchanged.
- Add browser smoke coverage for the target hint before acknowledgement.

## Out of Scope

- Row-specific acknowledgement actions.
- Backend API changes.
- ARCP outcome generation changes.

## Validation

- `pnpm validate`
