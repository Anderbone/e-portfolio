# 478 Admin Export Label Polish

## Goal

Make Admin Exports job and audit rows read like product UI instead of exposing internal export and resource keys.

## Changes

- Format export type, resource type, report key, action, and package-status values as human-readable labels.
- Keep the existing export actions and browser smoke coverage.

## Validation

- `pnpm validate`
