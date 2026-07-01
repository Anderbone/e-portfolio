# 121 Admin Notifications Disable Retry Without Failed Notification

## Goal

Keep `Retry failed admin notification` disabled until there is a failed admin notification.

## Scope

- Disable `Retry failed admin notification` when no admin notification has `failed` status.
- Keep delivery failure and retry behavior unchanged.
- Add browser smoke coverage for disabled before failure and after retry.

## Out of Scope

- Row-specific retry actions.
- Backend API changes.
- Notification provider behavior changes.

## Validation

- `pnpm validate`
