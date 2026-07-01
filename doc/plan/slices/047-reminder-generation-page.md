# 047 Reminder Generation Page

## Goal

Let the platform generate due reminder notifications from existing workflow state instead of only ARCP profile prompts.

## Scope

- Add reminder notification generation for assessment, supervision, MSF, certificate, and ARCP workflow records.
- Add an API route to generate due reminders with existing notification/preference handling.
- Add a web route at `/app/reminders`.
- Extend API and browser smoke coverage.

## Out of Scope

- Background worker scheduling.
- Email/SMS delivery.
- Durable task creation separate from notifications.

## Validation

- `pnpm validate`
