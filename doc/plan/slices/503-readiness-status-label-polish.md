# 503 Readiness Status Label Polish

## Goal

Make compliance and ARCP readiness summaries read like user-facing statuses instead of exposing lower-case readiness keys.

## Changes

- Format compliance passport readiness status with the shared label helper.
- Format compliance redaction state with the shared label helper.
- Keep ARCP readiness on the existing label helper path and update browser smoke to assert the readable status.

## Validation

- `pnpm validate`
