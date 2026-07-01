# 226 PDP Action Items Runtime

Goal: Add PDP action items for learning goals.

Scope:
- Add service/repo support for PDP actions using the existing `pdp_actions` table when a database is configured, with runtime fallback storage.
- Add API routes to create and complete an action item for the latest PDP goal.
- Add web actions and list output for PDP action items.
- Add API/browser smoke coverage.

Out of scope:
- Reminder generation.
- Notifications.
- New database tables.

Validation: pnpm validate
