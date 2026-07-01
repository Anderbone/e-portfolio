# 050 Task Centre Page

## Goal

Expose workflow tasks through runtime service, API, and a trainee task centre page.

## Scope

- Add platform task types and service helpers for creating/completing tasks.
- Persist tasks through the existing `tasks` table with runtime fallback.
- Create API endpoints to list tasks, create tasks from unread reminders, and mark a task done.
- Add a web task centre page and smoke coverage.

## Out of Scope

- A generic workflow rule engine.
- New task database columns or migrations.
- Email/push delivery.

## Validation

- `pnpm validate`
