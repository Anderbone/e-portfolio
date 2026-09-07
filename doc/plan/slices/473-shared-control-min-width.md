# 473 Shared Control Min Width

## Goal

Prevent form controls and buttons from forcing responsive grids wider than their panels.

## Changes

- Add `min-width: 0` to shared input, select, textarea, and button rules.
- Keep the fix in global CSS so existing filter grids and action panels benefit without markup churn.

## Validation

- `pnpm validate`
