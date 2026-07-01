# 193 ARCP Reviewer Overview Dashboard Page

Goal: Add an ARCP reviewer overview dashboard page backed by existing ARCP reviewer state.

Scope:
- Add a web route/link for an ARCP reviewer overview dashboard.
- Show aggregate counts for ARCP events, reviewer assignments, access windows, preparation checks, evidence packages, reviewer notes, outcome forms, outcomes, action items, and appeals from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing ARCP workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
