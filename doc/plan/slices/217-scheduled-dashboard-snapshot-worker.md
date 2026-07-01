# 217 Scheduled Dashboard Snapshot Worker

Goal: Add a worker adapter for recurring dashboard snapshot generation.

Scope:
- Add a worker job registration for dashboard snapshot generation using the existing worker job pattern.
- Add an API endpoint the worker can call to generate organisation, programme, and portfolio demo snapshots in one operation.
- Reuse the existing reporting snapshot services and repos; do not add new tables.
- Add API/worker smoke coverage for the scheduled snapshot generation path.

Out of scope:
- User-configurable schedules.
- Multi-tenant snapshot fanout beyond the demo runtime path.
- Snapshot retention policies.

Validation: pnpm validate
