# 496 Platform Notification Label Polish

## Goal

Make notification, preference, reminder, task, workflow, and delivery-history rows read like platform operations UI instead of exposing transport and workflow keys.

## Changes

- Format notification channels, template keys, notification types, delivery events, workflow rules/events, task types, priorities, and statuses with shared labels.
- Preserve domain acronyms such as ARCP, PDP, and SMS in rendered platform rows.
- Keep browser smoke coverage on trainee/admin notifications, notification templates, preferences, reminders, supervisor nomination notifications, and task/workflow rows.

## Validation

- `pnpm validate`
