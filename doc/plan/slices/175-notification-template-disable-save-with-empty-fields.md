# 175 Notification Template Disable Save With Empty Fields

## Goal

Disable notification template saves when subject or body is blank.

## Scope

- Disable `Save notification template` when the subject template or body template is blank after trimming.
- Render a short hint explaining the disabled state.
- Keep notification template API behavior unchanged.
- Add browser smoke coverage for the disabled state.

## Out of Scope

- Template syntax validation.
- Multi-template batch edits.
- Backend API changes.

## Validation

- `pnpm validate`
