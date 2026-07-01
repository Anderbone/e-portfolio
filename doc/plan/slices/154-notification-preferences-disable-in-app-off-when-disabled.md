# 154 Notification Preferences Disable In App Off When Disabled

## Goal

Disable trainee ARCP in-app notification disablement when in-app notifications are already off.

## Scope

- Disable `Disable ARCP in-app` when the ARCP notification preference already has in-app disabled.
- Render a short hint explaining the disabled state.
- Keep notification preference API behavior unchanged.
- Add browser smoke coverage for the disabled state after disabling in-app notifications.

## Out of Scope

- Admin notification preferences.
- SMS digest preference guards.
- Backend API changes.

## Validation

- `pnpm validate`
