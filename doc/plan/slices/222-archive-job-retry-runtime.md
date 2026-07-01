# 222 Archive Job Retry Runtime

Goal: Add archive job retry support for failed jobs.

Scope:
- Add feature service support to move failed archive jobs back to queued.
- Persist retried status through the existing `archive_jobs` table when a database is configured, with runtime fallback storage.
- Add an API route and web action to retry the latest failed demo archive job.
- Add API/browser smoke coverage.

Out of scope:
- Retry backoff policies.
- Error-message persistence.
- Actual archive/delete side effects.
- New database tables.

Validation: pnpm validate
