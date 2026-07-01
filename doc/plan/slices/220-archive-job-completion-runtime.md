# 220 Archive Job Completion Runtime

Goal: Add archive job status transition support.

Scope:
- Add feature service/repo support to mark queued archive jobs completed.
- Persist completed status and completion timestamps through the existing `archive_jobs` table when a database is configured, with runtime fallback storage.
- Add an API route and web action to complete the latest queued demo archive job.
- Add API/browser smoke coverage.

Out of scope:
- Actual archive/delete side effects.
- Failure retry policies.
- New database tables.

Validation: pnpm validate
