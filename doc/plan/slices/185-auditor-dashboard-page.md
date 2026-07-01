# 185 Auditor Dashboard Page

## Goal

Add an auditor dashboard page backed by existing audit and workflow events.

## Scope

- Add a web route/link for an auditor dashboard.
- Show aggregate counts for workflow events, export audit events, AI audit events, notification delivery events, and task/workflow rule activity from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for the dashboard aggregates after existing workflows run.

## Out of Scope

- New database tables.
- New API endpoints.
- Authentication or role binding changes.

## Validation

- `pnpm validate`
