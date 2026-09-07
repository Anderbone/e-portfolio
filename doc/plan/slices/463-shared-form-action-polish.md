# 463 Shared Form Action Polish

## Goal

Make repeated action panels read consistently across the app without adding a new component library.

## Changes

- Keep existing `panel form` markup and apply shared direct-child spacing.
- Constrain direct form action buttons to a stable operational width instead of letting every panel choose its own visual rhythm.
- Preserve existing page behavior, labels, and smoke selectors.

## Validation

- `pnpm validate`
