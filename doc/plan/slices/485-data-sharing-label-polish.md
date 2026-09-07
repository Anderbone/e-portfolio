# 485 Data Sharing Label Polish

## Goal

Make integration data-sharing agreement rows read like product UI instead of exposing lower-case agreement and status keys.

## Changes

- Add explicit labels for EHR, LMS, and HR portfolio-sharing agreement types.
- Format data-sharing agreement type and status values as human-readable labels.
- Keep the existing hospital integration browser smoke coverage.

## Validation

- `pnpm validate`
