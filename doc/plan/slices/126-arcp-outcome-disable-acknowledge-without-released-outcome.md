# 126 ARCP Outcome Disable Acknowledge Without Released Outcome

## Goal

Keep `Acknowledge ARCP outcome` disabled unless there is a released ARCP outcome that has not already been acknowledged.

## Scope

- Disable acknowledgement when no outcome has `released` status.
- Disable acknowledgement after the outcome status becomes `acknowledged`.
- Keep acknowledgement behavior unchanged.
- Add browser smoke coverage for the disabled acknowledged state.

## Out of Scope

- Row-specific acknowledgement actions.
- Backend API changes.
- ARCP outcome generation changes.

## Validation

- `pnpm validate`
