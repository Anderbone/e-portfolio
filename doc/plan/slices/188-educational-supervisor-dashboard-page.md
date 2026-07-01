# 188 Educational Supervisor Dashboard Page

Goal: Add an educational supervisor dashboard page backed by existing supervision and learner-progress state.

Scope:
- Add a web route/link for an educational supervisor dashboard.
- Show aggregate counts for WPBA requests, supervision review requests, ESR reports, MSF reports, portfolio evidence, supervisor worklist rows, workflow tasks, and notifications from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
