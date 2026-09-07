# 513 Data Access Security Label Polish

## Goal

Make data-access security event rows use readable event, severity, actor, and source labels instead of raw audit keys.

## Changes

- Format data-access audit security event type, severity, actor, client label, and source values with shared labels.
- Format integration governance security trail actors and sources with the same shared labels.
- Add a shared label for suspicious access events.
- Update browser smoke coverage for data-access audit security rows.

## Validation

- `pnpm validate`
