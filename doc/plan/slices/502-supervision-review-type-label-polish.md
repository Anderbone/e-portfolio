# 502 Supervision Review Type Label Polish

## Goal

Make supervision review request rows use clinical acronyms instead of raw review-type keys.

## Changes

- Add explicit shared labels for ESR and PSR review types.
- Keep supervision and detail rows on the existing label helper path.
- Update browser smoke coverage to assert `ESR · Sent` instead of the raw `esr` key.

## Validation

- `pnpm validate`
