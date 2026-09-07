# 466 App Shell Skip Target Focus

## Goal

Make the app-shell skip link land on a programmatically focusable workspace target.

## Changes

- Add `tabIndex={-1}` to the shared workspace target.
- Extend the browser smoke to guard the skip link href and focusable target.
- Keep the fix in the shared app shell instead of page-specific accessibility patches.

## Validation

- `pnpm validate`
