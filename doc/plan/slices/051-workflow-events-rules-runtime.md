# 051 Workflow Events Rules Runtime

## Goal

Make workflow events and rules runtime-backed so task generation can run through rules instead of direct notification conversion only.

## Scope

- Add `workflow_events` and `workflow_rules` schema/migration coverage from the blueprint.
- Add platform types, service helpers, and runtime/DB repos for workflow events/rules.
- Route reminder-backed task creation through active create-task workflow rules.
- Expose workflow events/rules through API and the task centre page.
- Extend unit/API/browser smoke coverage.

## Out of Scope

- A full expression language for rule conditions.
- Non-task workflow actions.
- Admin editing UI for arbitrary workflow rules.

## Validation

- `pnpm validate`
