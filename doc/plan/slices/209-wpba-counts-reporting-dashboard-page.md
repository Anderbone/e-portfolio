# 209 WPBA Counts Reporting Dashboard Page

Goal: Add a WPBA counts reporting dashboard page backed by existing assessment state.

Scope:
- Add a web route/link for a WPBA counts reporting dashboard.
- Show aggregate counts for WPBA requests, submitted requests, pending requests, assessment evidence, assessor-facing rows, assessment reminder notifications, supervisor worklist rows, and workflow tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing assessment workflow runs.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.
- Dedicated WPBA type/level dimensions until the runtime exposes them separately.

Validation: pnpm validate
