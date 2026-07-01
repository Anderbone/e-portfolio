# 156 Notification Preferences Disable SMS Digest When Active

## Goal

Disable trainee ARCP SMS daily digest enablement when SMS daily digest is already active.

## Scope

- Disable `Enable ARCP SMS daily digest` when the ARCP notification preference already has SMS enabled with daily digest.
- Render a short hint explaining the disabled state.
- Keep notification preference API behavior unchanged.
- Add browser smoke coverage for the disabled state after enabling SMS daily digest.

## Out of Scope

- Admin notification preferences.
- Turning SMS digest off.
- Backend API changes.

## Validation

- `pnpm validate`
