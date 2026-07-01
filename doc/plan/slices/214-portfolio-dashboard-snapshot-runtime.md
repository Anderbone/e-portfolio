# 214 Portfolio Dashboard Snapshot Runtime

Goal: Add runtime support for portfolio dashboard snapshots using the existing reporting snapshot table.

Scope:
- Add feature-level types/service/repo support for portfolio dashboard snapshots.
- Persist and list portfolio dashboard snapshots through the existing `portfolio_dashboard_snapshots` table when a database is configured, with runtime fallback storage.
- Add API routes to create and list demo portfolio snapshots from existing loaded dashboard metrics.
- Add a web page action/list for portfolio snapshots.
- Add unit/API/browser smoke coverage.

Out of scope:
- Organisation/programme snapshot writers.
- Scheduled snapshot jobs.
- New database tables.

Validation: pnpm validate
