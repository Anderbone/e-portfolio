# 504 Setup Status Label Polish

## Goal

Make portfolio setup and activity-template setup rows use readable statuses instead of lower-case lifecycle and mode keys.

## Changes

- Format portfolio type, portfolio type version, activity template, activity template version, and visibility-rule statuses with the shared label helper.
- Format portfolio setting modes such as enabled, disabled, required, and optional with the shared label helper.
- Update browser smoke coverage for the setup rows.

## Validation

- `pnpm validate`
