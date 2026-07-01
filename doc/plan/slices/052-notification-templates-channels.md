# 052 Notification Templates Channels

## Goal

Make notifications use blueprint-style template and channel metadata instead of being title/body-only records.

## Scope

- Add `notification_templates` schema/migration coverage.
- Add channel/template/subject/scheduled/sent fields to notifications.
- Add platform types, service helpers, and runtime/DB repo support for templates.
- Render generated notifications through default templates.
- Show notification templates and channel metadata in API/web/smoke coverage.

## Out of Scope

- External email/SMS delivery.
- Template editing UI.
- Digest scheduling.

## Validation

- `pnpm validate`
