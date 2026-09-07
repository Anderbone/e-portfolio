# 493 Hospital Provenance Label Polish

## Goal

Make hospital transfer, agreement category, imported case, and portfolio provenance rows read like clinical workflow UI instead of exposing source-system and resource keys.

## Changes

- Format hospital sync types, EHR source labels, agreement categories, imported case provenance, and portfolio provenance rows through the shared key-label helper.
- Keep browser smoke coverage on hospital transfer, integration agreement, imported case, activity, and provenance rows.

## Validation

- `pnpm validate`
