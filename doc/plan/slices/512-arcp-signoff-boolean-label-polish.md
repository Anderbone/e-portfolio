# 512 ARCP Signoff Boolean Label Polish

## Goal

Make ARCP signoff and release rows use explicit states instead of raw yes/no boolean text.

## Changes

- Format ARCP outcome detail sign/release booleans as `Signed` / `Not signed` and `Released` / `Not released`.
- Format reviewer outcome-form signoff rows with the same explicit labels.
- Update browser smoke coverage for signed and released states.

## Validation

- `pnpm validate`
