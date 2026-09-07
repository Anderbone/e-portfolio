# 533 - Activity Subject Metadata Label Polish

## Goal

Make activity revision, AI-check, and suggested-mapping subject summaries read like product UI instead of raw activity and redaction keys.

## Changes

- Render activity type, submission status, redaction status, revision count, and mapping count with readable labels.
- Render revision snapshot redaction status with a title-case label.
- Added browser smoke assertions for the polished subject summaries on revision, AI-check, and suggested-mapping pages.
- Updated evidence knowledge and review feedback with the completed polish slice.

## Validation

- Run `pnpm validate`.
