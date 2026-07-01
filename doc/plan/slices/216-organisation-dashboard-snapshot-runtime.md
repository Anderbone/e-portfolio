# 216 Organisation Dashboard Snapshot Runtime

Goal: Add runtime support for organisation dashboard snapshots using the existing reporting snapshot table.

Scope:
- Extend the reporting feature types/service/repo support for organisation dashboard snapshots.
- Persist and list organisation dashboard snapshots through the existing `organisation_dashboard_snapshots` table when a database is configured, with runtime fallback storage.
- Add API routes to create and list demo organisation snapshots from existing loaded governance/dashboard metrics.
- Add a web page action/list for organisation snapshots.
- Add unit/API/browser smoke coverage.

Out of scope:
- Scheduled snapshot jobs.
- New database tables.

Validation: pnpm validate
