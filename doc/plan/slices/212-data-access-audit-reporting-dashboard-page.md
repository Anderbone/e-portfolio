# 212 Data Access Audit Reporting Dashboard Page

Goal: Add a data access audit reporting dashboard page backed by existing audit, workflow, and provenance state.

Scope:
- Add a web route/link for a data access audit reporting dashboard.
- Show aggregate counts for export audit events, AI audit events, workflow events, notification delivery events, imported case provenance, MCP invocations, import batches, and import rows from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing export, AI, notification, hospital, and import workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
