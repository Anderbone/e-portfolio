# 150 Reminders Disable Generate With Existing Reminders

## Goal

Disable reminder generation once patient feedback reminders already exist.

## Scope

- Disable `Generate due reminders` when the page has a patient feedback reminder notification.
- Render a short hint explaining the disabled state.
- Keep reminder generation API behavior unchanged.
- Add browser smoke coverage for the disabled state after reminder generation.

## Out of Scope

- Reminder regeneration.
- Notification template changes.
- Backend API changes.

## Validation

- `pnpm validate`
