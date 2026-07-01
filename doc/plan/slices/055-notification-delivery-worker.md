# 055 Notification Delivery Worker

## Goal

Run due notification delivery automatically through the existing worker runtime.

## Scope

- Add a pg-boss job that posts to `/api/v1/notifications/deliver`.
- Register the delivery job alongside reminder generation.
- Extend worker unit and smoke coverage.

## Out of Scope

- External email/SMS provider integration.
- Digest batching logic.
- Retry/backoff tuning.

## Validation

- `pnpm validate`
