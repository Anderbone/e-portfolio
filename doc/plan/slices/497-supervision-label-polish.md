# 497 Supervision Label Polish

## Goal

Make supervision relationship, meeting, report, PDP summary, and supervisor worklist rows read like clinical supervision UI instead of exposing internal role/status keys.

## Changes

- Format supervisor roles, relationship statuses, relationship events, meeting types/statuses, report types/statuses, task assignees, and PDP summary statuses with shared labels.
- Label the supervisor report worklist row while preserving the existing worklist behavior and detail inspector.
- Keep browser smoke coverage on the supervisor relationship lifecycle, supervision meeting/report detail, PDP review summary, and role worklist rows.

## Validation

- `pnpm validate`
