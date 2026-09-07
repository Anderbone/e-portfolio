# 519 Activity Attachment Label Polish

## Goal

Make activity timeline attachment metadata readable instead of exposing lower-case labels and storage keys.

## Changes

- Format latest attachment type labels while preserving filenames.
- Title-case attachment redaction, scan, storage, and download metadata.
- Label attachment storage provider and bucket values with shared labels.
- Update browser smoke coverage and evidence knowledge.

## Validation

- `pnpm validate`
