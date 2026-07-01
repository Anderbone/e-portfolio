# 145 Mandatory Evidence Disable Create With Existing Item

## Goal

Disable mandatory evidence certificate creation once a certificate record already exists.

## Scope

- Disable `Add BLS certificate` when the page has any certificate record.
- Render a short hint explaining the disabled state.
- Keep mandatory evidence API behavior unchanged.
- Add browser smoke coverage for the disabled state after creation.

## Out of Scope

- Mandatory evidence editing.
- Multiple evidence templates.
- Backend API changes.

## Validation

- `pnpm validate`
