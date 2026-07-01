# 205 Outcome Distribution Reporting Dashboard Page

Goal: Add an outcome distribution reporting dashboard page backed by existing ARCP outcome state.

Scope:
- Add a web route/link for an outcome distribution reporting dashboard.
- Show aggregate counts for ARCP events, outcomes, outcome 1 decisions, signed outcome forms, released outcome forms, acknowledged outcomes, appeals, and follow-up action items from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing ARCP outcome workflow runs.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
