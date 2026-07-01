# 190 Trainee Progress Dashboard Page

Goal: Add a trainee progress dashboard page backed by existing learner state.

Scope:
- Add a web route/link for a trainee progress dashboard.
- Show aggregate counts for portfolio evidence, PDP items, WPBA requests, MSF reports, ARCP outcomes, compliance readiness, notifications, and workflow tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing learner workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
