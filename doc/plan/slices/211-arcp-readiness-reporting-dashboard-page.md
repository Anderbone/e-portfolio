# 211 ARCP Readiness Reporting Dashboard Page

Goal: Add an ARCP readiness reporting dashboard page backed by existing readiness and compliance passport state.

Scope:
- Add a web route/link for an ARCP readiness reporting dashboard.
- Show aggregate counts for ready passports, readiness blockers, readiness warnings, mandatory complete items, mandatory total items, certificate records, exam results, and training-time records from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing readiness and compliance workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.
- Multi-trainee cohort bucketing until the runtime exposes cohort trainee lists.

Validation: pnpm validate
