# 219 Scheduled Archive Job Worker

Goal: Add a worker adapter for recurring archive job queueing.

Scope:
- Add a worker job registration for archive job queueing using the existing worker job pattern.
- Reuse the existing archive job API route; do not add new tables.
- Add worker smoke coverage for the scheduled archive job path.

Out of scope:
- Actual archive/delete side effects.
- User-configurable schedules.
- Multi-tenant retention-policy fanout beyond the demo runtime path.

Validation: pnpm validate
