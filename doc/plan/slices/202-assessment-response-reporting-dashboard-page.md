# 202 Assessment Response Reporting Dashboard Page

Goal: Add an assessment response reporting dashboard page backed by existing WPBA assessment state.

Scope:
- Add a web route/link for an assessment response reporting dashboard.
- Show aggregate counts for WPBA requests, submitted requests, pending requests, assessment evidence, assessment reminder notifications, assessor-facing worklist rows, and workflow tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing assessment workflow runs.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.
- Response-time calculations that require additional timestamp exposure.

Validation: pnpm validate
