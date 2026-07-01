# 069 Notification Delivery Retry Action

## Goal

Let failed notification deliveries be explicitly requeued for delivery.

## Scope

- Requeue failed notifications to pending status.
- Persist retry state through the existing notification repo.
- Record a workflow event when delivery is requeued.
- Prove requeued notifications can be delivered by the existing delivery API.

## Out of Scope

- Automatic retry scheduling.
- Provider-specific retry backoff.
- Retry attempt counters.

## Validation

- `pnpm validate`
