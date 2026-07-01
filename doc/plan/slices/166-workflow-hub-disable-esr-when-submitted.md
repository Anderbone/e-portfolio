# 166 Workflow Hub Disable ESR When Submitted

## Goal

Disable the workflow hub `Submit ESR` action when its submitted result is already recorded.

## Scope

- Disable the workflow hub `Submit ESR` button after the supervisor report result exists.
- Render a short hint explaining the disabled state.
- Keep workflow execution API behavior unchanged.
- Add browser smoke coverage for the disabled state after the workflow hub ESR submission completes.

## Out of Scope

- Disabling every workflow hub action.
- Changing supervision report behavior.
- Backend API changes.

## Validation

- `pnpm validate`
