# 492 Integration Governance Label Polish

## Goal

Make integration governance audit rows read like product UI instead of exposing finding, sync, provenance, and severity keys.

## Changes

- Format governance findings, sync/webhook rows, provenance rows, and security events through the shared key-label helper.
- Keep browser smoke coverage on the integration governance audit page.

## Validation

- `pnpm validate`
