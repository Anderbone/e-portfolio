# 479 Admin Import Label Polish

## Goal

Make Admin Imports, Migration, and Retention rows read like product UI instead of exposing internal import, status, resource, and legal-basis keys.

## Changes

- Format import template, batch, row, migration mode, retention policy, and legal-basis values as human-readable labels.
- Keep existing import lifecycle, migration, and retention actions with browser smoke coverage.

## Validation

- `pnpm validate`
