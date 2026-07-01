# 189 Assessor Dashboard Page

Goal: Add an assessor dashboard page backed by existing assessment state.

Scope:
- Add a web route/link for an assessor dashboard.
- Show aggregate counts for WPBA requests, submitted requests, pending requests, supervisor reports, portfolio evidence, and workflow tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing assessment workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
