# 359 - PDP Action Detail Fields Runtime

## Goal

Expose blueprint PDP action due dates and assignees through runtime creation, persistence, API responses, and the learner PDP page.

## Scope

- Extend PDP action feature types and service creation for `dueDate` and trimmed `assignedToUserId`.
- Persist and hydrate `due_date` and `assigned_to_user_id` through runtime and DB-backed evidence repository paths.
- Accept and validate PDP action due dates through the portfolio PDP action API.
- Create demo PDP actions with due dates and explicit assignees from the learner PDP page.
- Render PDP action due dates and assignees in the learner PDP action list.
- Extend service/repo tests, API smoke, and browser smoke for PDP action detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
