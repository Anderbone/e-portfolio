# 194 Data Lineage Dashboard Page

Goal: Add a data lineage dashboard page backed by existing provenance, audit, import/export, AI, and MCP state.

Scope:
- Add a web route/link for a data lineage dashboard.
- Show aggregate counts for imported case provenance, export audit events, import batches, import rows, AI audit events, accepted AI suggestions, MCP invocations, and workflow events from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after existing import/export/AI/MCP workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
