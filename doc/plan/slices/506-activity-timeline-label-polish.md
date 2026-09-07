# 506 Activity Timeline Label Polish

## Goal

Make the trainee activity timeline use readable activity and attachment statuses instead of raw lower-case keys.

## Changes

- Format activity type, submission status, visibility, and redaction status in timeline rows with shared labels.
- Format attachment redaction and virus-scan statuses with shared labels.
- Update browser smoke coverage for reflection and attachment status rows.

## Validation

- `pnpm validate`
