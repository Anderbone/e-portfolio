# 161 Workflow Hub Disable Export When Requested

## Goal

Disable the workflow hub `Request export` action when its requested result is already recorded.

## Scope

- Disable the workflow hub `Request export` button after the export result exists.
- Render a short hint explaining the disabled state.
- Keep workflow execution API behavior unchanged.
- Add browser smoke coverage for the disabled state after the workflow hub export request completes.

## Out of Scope

- Disabling every workflow hub action.
- Changing export job behavior.
- Backend API changes.

## Validation

- `pnpm validate`
