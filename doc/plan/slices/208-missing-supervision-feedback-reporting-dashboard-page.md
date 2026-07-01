# 208 Missing Supervision Feedback Reporting Dashboard Page

Goal: Add a missing supervision and feedback reporting dashboard page backed by existing ESR and MSF state.

Scope:
- Add a web route/link for a missing supervision and feedback reporting dashboard.
- Show aggregate counts for review requests, ESR reports, missing ESR reports, MSF reports, missing MSF reports, patient feedback reports, missing patient feedback reports, and readiness warnings from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing supervision, MSF, patient feedback, and readiness workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.
- Dedicated PSR state until the runtime exposes PSR separately from ESR/supervision reports.

Validation: pnpm validate
