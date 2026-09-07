# 470 Shared List Row Wrapping

## Goal

Prevent dense operational rows from overflowing when they contain long IDs, emails, or route-like values.

## Changes

- Add shared wrapping behavior for row primary and secondary text.
- Keep the fix in global list-row CSS so existing pages benefit without markup churn.

## Validation

- `pnpm validate`
