# 494 Reporting Snapshot Label Polish

## Goal

Make dashboard, programme, and organisation snapshot rows read like reporting UI instead of exposing camelCase metric keys.

## Changes

- Format snapshot metric groups and nested metric names with human-readable labels.
- Preserve domain acronyms such as ARCP, WPBA, MSF, ESR/PSR, LTFT, and Mini-CEX.
- Keep browser smoke coverage on dashboard, programme, and organisation snapshot rows.

## Validation

- `pnpm validate`
