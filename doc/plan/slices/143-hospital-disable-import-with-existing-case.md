# 143 Hospital Disable Import With Existing Case

## Goal

Disable hospital case import once an imported case already exists.

## Scope

- Disable `Import de-identified case` when the page has any imported case.
- Render a short hint explaining the disabled state.
- Keep hospital import API behavior unchanged.
- Add browser smoke coverage for the disabled state after import.

## Out of Scope

- Case re-import.
- Hospital connection management.
- Backend API changes.

## Validation

- `pnpm validate`
