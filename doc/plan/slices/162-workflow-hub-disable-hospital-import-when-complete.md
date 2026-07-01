# 162 Workflow Hub Disable Hospital Import When Complete

## Goal

Disable the workflow hub `Import case` action when its imported result is already recorded.

## Scope

- Disable the workflow hub `Import case` button after the hospital import result exists.
- Render a short hint explaining the disabled state.
- Keep workflow execution API behavior unchanged.
- Add browser smoke coverage for the disabled state after the workflow hub hospital import completes.

## Out of Scope

- Disabling every workflow hub action.
- Changing hospital transfer behavior.
- Backend API changes.

## Validation

- `pnpm validate`
