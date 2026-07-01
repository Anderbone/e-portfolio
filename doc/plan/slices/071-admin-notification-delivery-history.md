# 071 Admin Notification Delivery History

## Goal

Show delivery, failure, and retry events beside admin notification rows.

## Scope

- Reuse existing workflow events on the admin notification page.
- Filter delivery events to visible admin notification IDs.
- Cover delivery history in browser smoke.

## Out of Scope

- Provider receipt metadata.
- Dedicated notification history tables.
- Timeline grouping or export.

## Validation

- `pnpm validate`
