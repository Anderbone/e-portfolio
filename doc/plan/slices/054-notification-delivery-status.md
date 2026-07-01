# 054 Notification Delivery Status

## Goal

Make notification delivery status runtime-backed so generated notifications can move to sent with `sent_at`.

## Scope

- Add notification delivery service helper.
- Add runtime/DB repo support for marking notifications delivered.
- Add API route to deliver due notifications.
- Add a notification centre action and smoke coverage for sent status.

## Out of Scope

- External email/SMS provider integration.
- Digest worker scheduling.
- Retry/backoff queues.

## Validation

- `pnpm validate`
