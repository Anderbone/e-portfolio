# 191 Admin Operations Dashboard Page

Goal: Add an admin operations dashboard page backed by existing admin and integration state.

Scope:
- Add a web route/link for an admin operations dashboard.
- Show aggregate counts for export jobs, export audit events, import batches, import rows, exam results, mandatory evidence items, certificate records, AI suggestions, imported cases, and MCP invocations from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing admin workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
