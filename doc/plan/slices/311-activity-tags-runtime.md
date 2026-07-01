# 311 Activity Tags Runtime

Goal: Add runtime tag catalogue and activity tag assignment support matching the blueprint `tags` and `activity_tags` tables.

Scope:
- Add feature types and service helpers for tags and activity tag assignments.
- Add memory and DB-backed evidence repo paths to list/save tags and activity tag links.
- Add API routes to list portfolio tags and tag an activity.
- Add trainee timeline controls for a custom tag and render the assigned tag on the row.
- Extend service, API, and browser smoke coverage for user-assigned activity tags.

Out of scope:
- Tag management admin screens.
- AI-suggested tag review queues.
- Programme-required tag enforcement in ARCP preparation checks.

Validation: pnpm validate
