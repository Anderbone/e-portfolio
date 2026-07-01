# 157 Admin Notification Preferences Disable SMS Digest When Active

## Goal

Disable admin ARCP SMS weekly digest enablement when SMS weekly digest is already active.

## Scope

- Disable `Enable admin SMS weekly digest` when the admin ARCP notification preference already has SMS enabled with weekly digest.
- Render a short hint explaining the disabled state.
- Keep notification preference API behavior unchanged.
- Add browser smoke coverage for the disabled state after enabling admin SMS weekly digest.

## Out of Scope

- Trainee notification preferences.
- Turning SMS digest off.
- Backend API changes.

## Validation

- `pnpm validate`
