# 063 Admin Notification Delivery Action

## Goal

Let admins trigger due notification delivery from the admin notification centre.

## Scope

- Add an admin notification delivery button using the existing delivery API.
- Refresh admin notification rows after the delivery action.
- Cover the admin delivery action in browser smoke.

## Out of Scope

- External SMS/email provider integration.
- New worker or delivery endpoint.
- Bulk delivery controls.

## Validation

- `pnpm validate`
