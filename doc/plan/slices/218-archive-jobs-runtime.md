# 218 Archive Jobs Runtime

Goal: Add runtime support for archive jobs using the existing archive job table.

Scope:
- Add feature-level types/service/repo support for archive jobs in the compliance feature.
- Persist and list archive jobs through the existing `archive_jobs` table when a database is configured, with runtime fallback storage.
- Add API routes to create and list demo archive jobs for the demo portfolio.
- Add a web page action/list for archive jobs.
- Add unit/API/browser smoke coverage.

Out of scope:
- Actual data deletion or archival side effects.
- Retention-policy scheduling.
- New database tables.

Validation: pnpm validate
