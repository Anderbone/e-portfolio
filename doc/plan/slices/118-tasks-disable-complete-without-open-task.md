# 118 Tasks Disable Complete Without Open Task

## Goal

Keep `Complete open task` disabled until there is an open task.

## Scope

- Disable `Complete open task` when no task has `open` status.
- Keep task creation and completion behavior unchanged.
- Add browser smoke coverage for disabled before task creation and after completion.

## Out of Scope

- Row-specific task actions.
- Backend API changes.
- Notification task behavior changes.

## Validation

- `pnpm validate`
