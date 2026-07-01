# 176 Evidence Disable Submit With Empty Title

## Goal

Disable evidence submission when the title is blank.

## Scope

- Disable `Submit mapped case log` when the title is blank after trimming.
- Render a short hint explaining the disabled state.
- Keep evidence API behavior unchanged.
- Add browser smoke coverage for the disabled state.

## Out of Scope

- Summary validation.
- Evidence type selection.
- Backend API changes.

## Validation

- `pnpm validate`
