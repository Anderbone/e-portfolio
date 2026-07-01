# 210 Curriculum Coverage Reporting Dashboard Page

Goal: Add a curriculum coverage reporting dashboard page backed by existing portfolio coverage state.

Scope:
- Add a web route/link for a curriculum coverage reporting dashboard.
- Show aggregate counts for portfolio evidence, mapped submitted activities, mapped curriculum nodes, PDP items, mandatory evidence items, incomplete mandatory evidence items, ready passports, and workflow tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing evidence, PDP, compliance, and workflow paths run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.
- Full curriculum requirement matrix until the runtime exposes a matrix read model.

Validation: pnpm validate
