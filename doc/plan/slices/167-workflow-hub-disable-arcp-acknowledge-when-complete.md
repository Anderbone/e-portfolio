# 167 Workflow Hub Disable ARCP Acknowledge When Complete

## Goal

Disable the workflow hub `Acknowledge outcome` action when its acknowledged result is already recorded.

## Scope

- Disable the workflow hub `Acknowledge outcome` button after the ARCP outcome result exists.
- Render a short hint explaining the disabled state.
- Keep workflow execution API behavior unchanged.
- Add browser smoke coverage for the disabled state after the workflow hub ARCP acknowledgement completes.

## Out of Scope

- Disabling every workflow hub action.
- Changing ARCP outcome behavior.
- Backend API changes.

## Validation

- `pnpm validate`
