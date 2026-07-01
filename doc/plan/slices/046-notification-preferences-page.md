# 046 Notification Preferences Page

## Goal

Let users control in-app/email preferences for notification types already used by the platform.

## Scope

- Add notification preference type/service/repo support using the existing `notification_preferences` table.
- Add API routes to list and update notification preferences.
- Make ARCP prompt notification creation respect the in-app preference.
- Add a web route at `/app/notification-preferences`.
- Extend API and browser smoke coverage.

## Out of Scope

- SMS/digest settings absent from the current schema.
- Quiet-hours editing.
- Background scheduled delivery.

## Validation

- `pnpm validate`
