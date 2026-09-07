# 501 Export Status Label Polish

## Goal

Finish the export label cleanup so export jobs and completion feedback do not expose lower-case lifecycle keys.

## Changes

- Format export job lifecycle statuses with the shared label helper.
- Format export completion status messages with the export type label.
- Format export audit actors through the same user label helper.
- Keep browser smoke coverage on queued and completed export rows for portfolio PDF, portfolio ZIP, CSV report, audit-log, and ARCP pack exports.

## Validation

- `pnpm validate`
