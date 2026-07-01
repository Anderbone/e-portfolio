# 186 Revalidation Officer Dashboard Page

Goal: Add a revalidation officer dashboard page backed by existing compliance and readiness state.

Scope:
- Add a web route/link for a revalidation officer dashboard.
- Show aggregate counts for compliance passport readiness, mandatory evidence, exam results, training-time records, ARCP readiness blockers/warnings, MSF reports, and patient feedback state from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing compliance workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
