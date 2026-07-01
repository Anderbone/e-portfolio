# 141 Exams Disable Import With Existing Result

## Goal

Disable exam result import once an exam result already exists.

## Scope

- Disable `Import AKT result` when the page has any exam result.
- Render a short hint explaining the disabled state.
- Keep exam import API behavior unchanged.
- Add browser smoke coverage for the disabled state after import.

## Out of Scope

- Exam result correction.
- Multiple exam diets.
- Backend API changes.

## Validation

- `pnpm validate`
