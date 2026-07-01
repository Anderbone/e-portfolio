# 164 Workflow Hub Disable WPBA When Submitted

## Goal

Disable the workflow hub `Run WPBA` action when its submitted result is already recorded.

## Scope

- Disable the workflow hub `Run WPBA` button after the WPBA workflow result exists.
- Render a short hint explaining the disabled state.
- Keep workflow execution API behavior unchanged.
- Add browser smoke coverage for the disabled state after the workflow hub WPBA completes.

## Out of Scope

- Disabling every workflow hub action.
- Changing assessment request behavior.
- Backend API changes.

## Validation

- `pnpm validate`
