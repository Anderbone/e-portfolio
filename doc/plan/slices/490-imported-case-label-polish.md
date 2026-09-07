# 490 Imported Case Label Polish

## Goal

Make imported case rows read like product UI instead of exposing lower-case submission and trainee-review status keys.

## Changes

- Format imported case submission, data sharing, and trainee-review status values as human-readable labels.
- Keep the existing hospital transfer and trainee imported-case browser smoke coverage.

## Validation

- `pnpm validate`
