# 369 - Assessment Reminders Runtime

## Goal

Carry blueprint assessment reminder records through feature types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add an `AssessmentReminder` feature type.
- Add service helpers to create pending reminders and mark them sent.
- Extend the assessment repository with DB-backed `assessment_reminders` save/list methods and in-memory fallback storage.
- Add runtime store support for assessment reminders.
- Automatically create a due reminder when an assessment request is created.
- Add assessment reminder list, manual create, and send API routes.
- Extend service, repository, and API smoke coverage for reminder creation and sent transitions.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
