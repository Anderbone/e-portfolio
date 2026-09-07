# 469 Shared Dashboard List Metric Polish

## Goal

Bring dashboard summary lists into the same metric-tile treatment as shared governance dashboards.

## Changes

- Reuse the existing metric-list CSS for `dashboard-list` summaries.
- Reset dashboard list bullets/margins so `ul` summaries render as first-class metric tiles.
- Keep the fix in shared CSS instead of changing individual page markup.

## Validation

- `pnpm validate`
