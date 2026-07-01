# 151 Notifications Disable Deliver Without Pending

## Goal

Disable notification delivery when no pending notifications exist.

## Scope

- Disable `Deliver due notifications` when the page has no pending notifications.
- Render a short hint explaining the disabled state.
- Keep delivery API behavior unchanged.
- Add browser smoke coverage for the disabled state after notifications are delivered.

## Out of Scope

- Notification retry.
- Admin notification delivery.
- Backend API changes.

## Validation

- `pnpm validate`
