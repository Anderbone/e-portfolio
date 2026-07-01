# 207 Supervisor Workload Reporting Dashboard Page

Goal: Add a supervisor workload reporting dashboard page backed by existing supervision and worklist state.

Scope:
- Add a web route/link for a supervisor workload reporting dashboard.
- Show aggregate counts for review requests, ESR reports, supervisor worklist rows, WPBA requests, MSF reports, open workflow tasks, completed workflow tasks, and supervisor notifications from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing supervision, assessment, MSF, task, and notification workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
