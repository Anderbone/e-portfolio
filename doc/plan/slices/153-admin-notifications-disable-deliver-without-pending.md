# 153 Admin Notifications Disable Deliver Without Pending

## Goal

Disable admin notification delivery when no pending admin notifications exist.

## Scope

- Disable `Deliver admin notifications` when the page has no pending admin notifications.
- Render a short hint explaining the disabled state.
- Keep admin delivery API behavior unchanged.
- Add browser smoke coverage for the disabled state after delivery.

## Out of Scope

- Admin notification retry.
- Trainee notification delivery.
- Backend API changes.

## Validation

- `pnpm validate`
