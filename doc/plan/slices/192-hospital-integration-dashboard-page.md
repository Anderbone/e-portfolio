# 192 Hospital Integration Dashboard Page

Goal: Add a hospital integration dashboard page backed by existing hospital transfer and MCP state.

Scope:
- Add a web route/link for a hospital integration dashboard.
- Show aggregate counts for imported cases, MCP invocations, MCP approvals, hospital workflow events, imported evidence, and provenance-backed export/import activity from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing hospital workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
