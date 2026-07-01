# 206 Appeals Follow-Up Reporting Dashboard Page

Goal: Add an appeals and outcome follow-up reporting dashboard page backed by existing ARCP appeal and action-item state.

Scope:
- Add a web route/link for an appeals follow-up reporting dashboard.
- Show aggregate counts for appeals, submitted appeals, resolved appeals, action items, open action items, completed action items, ARCP outcomes, and workflow tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing appeal and action-item workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
