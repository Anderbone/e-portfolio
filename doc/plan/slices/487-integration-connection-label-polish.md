# 487 Integration Connection Label Polish

## Goal

Make integration connection and SMART launch rows read like product UI instead of exposing lower-case type, protocol, and status keys.

## Changes

- Add explicit labels for EHR, identity-provider, SMART-on-FHIR, and launch-started keys.
- Format integration connection type/protocol/status and SMART launch status values as human-readable labels.
- Keep the existing hospital integration browser smoke coverage.

## Validation

- `pnpm validate`
