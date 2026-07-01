# 048 Scheduled Reminder Worker

## Goal

Wire the reminder generator into `app/worker` so reminders can run from a scheduled job adapter instead of only a manual web/API action.

## Scope

- Add a worker job that calls the existing reminder-generation API route.
- Register the job with the worker job registry.
- Add a smoke check for the worker adapter.

## Out of Scope

- New reminder business rules.
- Email/SMS delivery.
- Owning a custom scheduler beyond the existing `pg-boss` worker seam.

## Validation

- `pnpm validate`
