# 544 - Activity Flag Control Label Polish

## Goal

Make the activity flag control read like product UI instead of asking users to type an internal key.

## Changes

- Replaced the free-text activity flag input with a readable select that preserves the submitted `needs_review` value.
- Updated browser smoke coverage for the polished flag option.
- Updated evidence knowledge and review feedback with the completed polish slice.

## Validation

- Run `pnpm validate`.
