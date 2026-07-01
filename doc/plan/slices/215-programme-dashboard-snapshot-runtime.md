# 215 Programme Dashboard Snapshot Runtime

Goal: Add runtime support for programme dashboard snapshots using the existing reporting snapshot table.

Scope:
- Extend the reporting feature types/service/repo support for programme dashboard snapshots.
- Persist and list programme dashboard snapshots through the existing `programme_dashboard_snapshots` table when a database is configured, with runtime fallback storage.
- Add API routes to create and list demo programme snapshots from existing loaded programme/outcome dashboard metrics.
- Add a web page action/list for programme snapshots.
- Add unit/API/browser smoke coverage.

Out of scope:
- Organisation snapshot writers.
- Scheduled snapshot jobs.
- New database tables.

Validation: pnpm validate
