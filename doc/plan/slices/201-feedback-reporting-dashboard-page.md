# 201 Feedback Reporting Dashboard Page

Goal: Add a feedback reporting dashboard page backed by existing MSF and patient feedback state.

Scope:
- Add a web route/link for a feedback reporting dashboard.
- Show aggregate counts for MSF reports, released MSF reports, patient feedback reports, patient feedback invitations, pending patient feedback invitations, feedback reminder notifications, and delivery workflow events from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing MSF and patient feedback workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
