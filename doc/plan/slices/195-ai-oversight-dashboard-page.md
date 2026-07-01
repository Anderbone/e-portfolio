# 195 AI Oversight Dashboard Page

Goal: Add an AI oversight dashboard page backed by existing AI governance state.

Scope:
- Add a web route/link for an AI oversight dashboard.
- Show aggregate counts for AI suggestions, pending suggestions, accepted suggestions, model runs, AI audit events, AI workflow events, and workflow tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing AI workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
