# 147 Tasks Disable Create With Existing Task

## Goal

Disable task creation from reminders once workflow tasks already exist.

## Scope

- Disable `Create tasks from reminders` when the page has any workflow task.
- Render a short hint explaining the disabled state.
- Keep task creation API behavior unchanged.
- Add browser smoke coverage for the disabled state after task creation.

## Out of Scope

- Task regeneration.
- Workflow rule editing.
- Backend API changes.

## Validation

- `pnpm validate`
