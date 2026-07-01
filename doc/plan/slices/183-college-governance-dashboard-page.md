# 183 College Governance Dashboard Page

## Goal

Add a college governance dashboard page backed by existing runtime state.

## Scope

- Add a web route/link for a college governance dashboard.
- Show aggregate counts for portfolio evidence, WPBA requests, ESR reports, MSF reports, ARCP outcomes, export jobs, AI suggestions, imported cases, and MCP approvals from existing runtime state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for the dashboard aggregates after existing workflows run.

## Out of Scope

- New database tables.
- New API endpoints.
- Authentication or role binding changes.

## Validation

- `pnpm validate`
