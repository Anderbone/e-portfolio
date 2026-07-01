# 160 Workflow Hub Disable AI Mapping When Complete

## Goal

Disable the workflow hub `Accept AI mapping` action when its accepted result is already recorded.

## Scope

- Disable the workflow hub `Accept AI mapping` button after the AI suggestion result exists.
- Render a short hint explaining the disabled state.
- Keep workflow execution API behavior unchanged.
- Add browser smoke coverage for the disabled state after the workflow hub AI mapping completes.

## Out of Scope

- Disabling every workflow hub action.
- Changing AI suggestion service behavior.
- Backend API changes.

## Validation

- `pnpm validate`
