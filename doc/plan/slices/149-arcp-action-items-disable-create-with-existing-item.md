# 149 ARCP Action Items Disable Create With Existing Item

## Goal

Disable ARCP action item creation once an action item already exists.

## Scope

- Disable `Add action item` when the page has any action item.
- Render a short hint explaining the disabled state.
- Keep action item API behavior unchanged.
- Add browser smoke coverage for the disabled state after action item creation.

## Out of Scope

- Action item regeneration.
- Action item editing.
- Backend API changes.

## Validation

- `pnpm validate`
