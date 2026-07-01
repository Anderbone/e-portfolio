# 163 Workflow Hub Disable MCP Request When Requested

## Goal

Disable the workflow hub `Request MCP approval` action when its requested result is already recorded.

## Scope

- Disable the workflow hub `Request MCP approval` button after the MCP invocation result exists.
- Render a short hint explaining the disabled state.
- Keep workflow execution API behavior unchanged.
- Add browser smoke coverage for the disabled state after the workflow hub MCP approval request completes.

## Out of Scope

- Disabling every workflow hub action.
- Changing MCP approval behavior.
- Backend API changes.

## Validation

- `pnpm validate`
