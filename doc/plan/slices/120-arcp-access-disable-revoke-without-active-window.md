# 120 ARCP Access Disable Revoke Without Active Window

## Goal

Keep `Revoke active access` disabled until there is an active ARCP access window.

## Scope

- Disable `Revoke active access` when no access window has `active` status.
- Keep access grant and revoke behavior unchanged.
- Add browser smoke coverage for disabled before grant and after revoke.

## Out of Scope

- Row-specific access window actions.
- Backend API changes.
- Access window date validation changes.

## Validation

- `pnpm validate`
