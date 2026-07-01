# 198 Portfolio Reporting Dashboard Page

Goal: Add a portfolio reporting dashboard page backed by existing learner, review, and compliance state.

Scope:
- Add a web route/link for a portfolio reporting dashboard.
- Show aggregate counts for portfolio evidence, PDP items, WPBA requests, ESR reports, MSF reports, ARCP outcomes, compliance readiness, mandatory evidence items, and training-time records from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing learner/reporting workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
