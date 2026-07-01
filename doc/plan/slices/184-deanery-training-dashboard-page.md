# 184 Deanery Training Dashboard Page

## Goal

Add a deanery training dashboard page backed by existing runtime state.

## Scope

- Add a web route/link for a deanery training dashboard.
- Show training oversight counts for review requests, ESR reports, ARCP events/outcomes, ARCP checks, appeals, action items, profile prompts, reminders, and tasks from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for the dashboard aggregates after existing workflows run.

## Out of Scope

- New database tables.
- New API endpoints.
- Authentication or role binding changes.

## Validation

- `pnpm validate`
