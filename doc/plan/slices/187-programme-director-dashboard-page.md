# 187 Programme Director Dashboard Page

Goal: Add a programme director dashboard page backed by existing programme and workflow state.

Scope:
- Add a web route/link for a programme director dashboard.
- Show aggregate counts for portfolio evidence, WPBA requests, supervision reviews, ESR reports, MSF reports, ARCP events, ARCP readiness checks, action items, and workflow tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
