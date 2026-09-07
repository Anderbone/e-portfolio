# 538 - Supervision Detail Metadata Label Polish

## Goal

Make supervision detail metadata read like product UI instead of lower-case labels.

## Changes

- Title-case review request, meeting, action, and supervisor report metadata prefixes.
- Render supervisor/reviewer user ids through the existing label helper.
- Updated browser smoke coverage for the polished report metadata.
- Updated supervision knowledge and review feedback with the completed polish slice.

## Validation

- Run `pnpm validate`.
