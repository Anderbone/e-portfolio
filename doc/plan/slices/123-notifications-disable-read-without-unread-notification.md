# 123 Notifications Disable Read Without Unread Notification

## Goal

Keep `Mark delivered notification read` disabled until there is a trainee notification that can be marked read.

## Scope

- Disable `Mark delivered notification read` when no trainee notification has `unread` or `sent` status.
- Keep mark-read behavior unchanged.
- Add browser smoke coverage for enabled with a readable notification and disabled after the readable notification is read.

## Out of Scope

- Row-specific read actions.
- Backend API changes.
- Notification delivery behavior changes.

## Validation

- `pnpm validate`
