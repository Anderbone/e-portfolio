# 146 Training Time Disable Create With Existing Record

## Goal

Disable training-time adjustment creation once a training-time record already exists.

## Scope

- Disable `Record LTFT adjustment` when the page has any training-time record.
- Render a short hint explaining the disabled state.
- Keep training-time API behavior unchanged.
- Add browser smoke coverage for the disabled state after creation.

## Out of Scope

- Training-time record editing.
- Multiple LTFT periods.
- Backend API changes.

## Validation

- `pnpm validate`
