# 197 Task Workflow Operations Dashboard Page

Goal: Add a task/workflow operations dashboard page backed by existing task, workflow event, rule, and notification state.

Scope:
- Add a web route/link for a task/workflow operations dashboard.
- Show aggregate counts for tasks, open tasks, done tasks, workflow events, workflow rules, notification delivery events, trainee notifications, and admin notifications from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing task and notification workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
