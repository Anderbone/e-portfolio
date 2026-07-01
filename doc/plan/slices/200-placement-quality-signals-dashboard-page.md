# 200 Placement Quality Signals Dashboard Page

Goal: Add a placement quality signals dashboard page backed by existing supervision, feedback, evidence, and action state.

Scope:
- Add a web route/link for a placement quality signals dashboard.
- Show aggregate counts for portfolio evidence, review requests, ESR reports, MSF reports, patient feedback reports, action items, open action items, and workflow tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing supervision, feedback, and ARCP workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
