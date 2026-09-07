# 486 Integration Identity Label Polish

## Goal

Make integration service account and external identity rows read like product UI instead of exposing lower-case status keys.

## Changes

- Format service account status, token status, and external identity link status values as human-readable labels.
- Keep the existing hospital integration browser smoke coverage.

## Validation

- `pnpm validate`
