# 134 ARCP Assignment Disable With Existing Assignment

## Goal

Disable ARCP reviewer assignment once a reviewer assignment already exists.

## Scope

- Disable `Assign reviewer` when the page has any reviewer assignment.
- Render a short hint explaining the disabled state.
- Keep assignment API behavior unchanged.
- Add browser smoke coverage for the disabled state after assignment.

## Out of Scope

- Assignment replacement.
- Multiple-reviewer panel management.
- Backend API changes.

## Validation

- `pnpm validate`
