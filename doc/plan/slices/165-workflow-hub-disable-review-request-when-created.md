# 165 Workflow Hub Disable Review Request When Created

## Goal

Disable the workflow hub `Request review` action when its created result is already recorded.

## Scope

- Disable the workflow hub `Request review` button after the review request result exists.
- Render a short hint explaining the disabled state.
- Keep workflow execution API behavior unchanged.
- Add browser smoke coverage for the disabled state after the workflow hub review request completes.

## Out of Scope

- Disabling every workflow hub action.
- Changing supervision review behavior.
- Backend API changes.

## Validation

- `pnpm validate`
