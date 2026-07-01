# 056 Notification Digest Delivery

## Goal

Make notification delivery respect saved digest frequency preferences.

## Scope

- Deliver instant notifications immediately.
- Hold daily and weekly digest notifications until their digest boundary.
- Suppress delivery when digest frequency is off.
- Extend service and API smoke coverage.

## Out of Scope

- External email/SMS provider integration.
- Separate digest batch records.
- User-configurable digest send time.

## Validation

- `pnpm validate`
