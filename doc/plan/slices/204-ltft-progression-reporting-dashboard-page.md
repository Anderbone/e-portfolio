# 204 LTFT Progression Reporting Dashboard Page

Goal: Add an LTFT adjusted progression reporting dashboard page backed by existing training-time and compliance passport state.

Scope:
- Add a web route/link for an LTFT progression reporting dashboard.
- Show aggregate counts for training-time records, LTFT records, active records, approved records, ready passports, readiness blockers, readiness warnings, and workflow tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing training-time and readiness workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
