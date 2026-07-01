# 135 ARCP Access Disable Grant With Active Window

## Goal

Disable ARCP reviewer access grant while an active access window already exists.

## Scope

- Disable `Grant reviewer access` when the page has an active access window.
- Render a short hint explaining the disabled state.
- Keep grant and revoke API behavior unchanged.
- Add browser smoke coverage for grant disabled while active and enabled after revoke.

## Out of Scope

- Access window extension.
- Multiple reviewer access windows.
- Backend API changes.

## Validation

- `pnpm validate`
