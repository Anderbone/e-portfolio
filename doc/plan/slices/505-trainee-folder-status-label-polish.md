# 505 Trainee Folder Status Label Polish

## Goal

Make trainee folder-review and career-history setup rows use readable statuses instead of lower-case keys.

## Changes

- Format training-stage, portfolio-folder, review-period, and career-entry statuses with the shared label helper.
- Format career-history verifier user IDs with the shared label helper.
- Update browser smoke coverage for open review-period rows.

## Validation

- `pnpm validate`
