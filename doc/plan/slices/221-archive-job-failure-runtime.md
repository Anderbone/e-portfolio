# 221 Archive Job Failure Runtime

Goal: Add archive job failure status support.

Scope:
- Add feature service support to mark queued/running archive jobs failed.
- Persist failed status through the existing `archive_jobs` table when a database is configured, with runtime fallback storage.
- Add an API route and web action to fail the latest queued demo archive job.
- Add API/browser smoke coverage.

Out of scope:
- Retry policies.
- Error-message persistence beyond existing archive job columns.
- Actual archive/delete side effects.
- New database tables.

Validation: pnpm validate
