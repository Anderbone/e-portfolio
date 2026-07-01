# 045 In-App Notifications Page

## Goal

Give users a notification centre that surfaces ARCP prompt reminders outside the ARCP workflow.

## Scope

- Add notification type/service/repo support using the existing `notifications` table.
- Add API routes to list notifications, create ARCP prompt notifications, and mark a notification read.
- Add a web route at `/app/notifications`.
- Extend API and browser smoke coverage.

## Out of Scope

- Email/SMS delivery.
- Background scheduling.
- Editable notification templates/preferences.

## Validation

- `pnpm validate`
