# 062 Admin Notification Delivery

## Goal

Deliver due admin escalation notification rows through the existing delivery path.

## Scope

- Include admin notifications and preferences in `/api/v1/notifications/deliver`.
- Refresh admin notifications after browser delivery actions.
- Cover pending admin SMS escalation delivery in API smoke.

## Out of Scope

- External SMS/email provider integration.
- Separate admin delivery worker job.
- Bulk admin notification controls.

## Validation

- `pnpm validate`
