# 155 Notification Preferences Disable In App On When Enabled

## Goal

Disable trainee ARCP in-app notification enablement when in-app notifications are already on.

## Scope

- Disable `Enable ARCP in-app` when the ARCP notification preference already has in-app enabled.
- Render a short hint explaining the disabled state.
- Keep notification preference API behavior unchanged.
- Add browser smoke coverage for the disabled state after enabling in-app notifications.

## Out of Scope

- Admin notification preferences.
- SMS digest preference guards.
- Backend API changes.

## Validation

- `pnpm validate`
