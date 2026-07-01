# 159 Workflow Hub Disable MSF Release When Complete

## Goal

Disable the workflow hub `Release MSF` action when its MSF release result is already recorded.

## Scope

- Disable the workflow hub `Release MSF` button after the MSF release workflow result exists.
- Render a short hint explaining the disabled state.
- Keep workflow execution API behavior unchanged.
- Add browser smoke coverage for the disabled state after the workflow hub MSF release completes.

## Out of Scope

- Disabling every workflow hub action.
- Changing role work queue generation.
- Backend API changes.

## Validation

- `pnpm validate`
