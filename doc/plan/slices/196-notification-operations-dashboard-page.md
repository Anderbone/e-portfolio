# 196 Notification Operations Dashboard Page

Goal: Add a notification operations dashboard page backed by existing notification, template, preference, and workflow state.

Scope:
- Add a web route/link for a notification operations dashboard.
- Show aggregate counts for trainee notifications, admin notifications, templates, trainee preferences, admin preferences, delivery workflow events, and workflow rules from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing notification workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
