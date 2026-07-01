# 199 Programme Outcomes Reporting Dashboard Page

Goal: Add a programme outcomes reporting dashboard page backed by existing ARCP, appeal, action-item, and readiness state.

Scope:
- Add a web route/link for a programme outcomes reporting dashboard.
- Show aggregate counts for ARCP events, outcomes, signed/released outcome forms, appeals, action items, preparation checks, readiness blockers, readiness warnings, and follow-up tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing ARCP workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
