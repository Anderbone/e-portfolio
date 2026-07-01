# 152 Notifications Disable Create With Existing ARCP Prompt

## Goal

Disable ARCP prompt notification creation once an ARCP prompt notification already exists.

## Scope

- Disable `Create ARCP prompt notifications` when the page has any `arcp.profile_prompt` notification.
- Render a short hint explaining the disabled state.
- Keep notification creation API behavior unchanged.
- Add browser smoke coverage for the disabled state after creation.

## Out of Scope

- Notification regeneration.
- Notification template changes.
- Backend API changes.

## Validation

- `pnpm validate`
