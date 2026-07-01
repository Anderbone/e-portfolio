# 068 Notification Delivery Failure Status

## Goal

Represent failed notification delivery attempts without retrying them as sent.

## Scope

- Add `failed` as a notification delivery status.
- Prevent failed notifications from being delivered by the existing delivery route.
- Add a minimal failure API action and workflow event trail.
- Cover failure status in service and API smoke tests.

## Out of Scope

- External provider integration.
- Automatic retry policy.
- Durable provider receipt storage.

## Validation

- `pnpm validate`
