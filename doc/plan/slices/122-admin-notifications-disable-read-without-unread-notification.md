# 122 Admin Notifications Disable Read Without Unread Notification

## Goal

Keep `Mark admin notification read` disabled until there is an admin notification that is not read.

## Scope

- Disable `Mark admin notification read` when every admin notification has `read` status.
- Keep mark-read behavior unchanged.
- Add browser smoke coverage for enabled with a non-read notification and disabled once all admin notifications are read.

## Out of Scope

- Row-specific read actions.
- Backend API changes.
- Notification delivery behavior changes.

## Validation

- `pnpm validate`
