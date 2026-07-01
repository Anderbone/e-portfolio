# 061 Admin Notification Preferences

## Goal

Expose admin notification preferences for ARCP blocker escalations.

## Scope

- Add admin notification preference list/save API routes.
- Add an admin notification settings page.
- Apply admin preferences during reminder escalation fanout.
- Cover preference save and fanout in API/browser smoke tests.

## Out of Scope

- Global notification policy management.
- Provider send configuration.
- Per-programme escalation rules.

## Validation

- `pnpm validate`
