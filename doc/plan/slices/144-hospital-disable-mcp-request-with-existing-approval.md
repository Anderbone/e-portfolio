# 144 Hospital Disable MCP Request With Existing Approval

## Goal

Disable MCP approval request once an MCP approval already exists.

## Scope

- Disable `Request MCP approval` when the page has any MCP approval.
- Render a short hint explaining the disabled state.
- Keep MCP approval request API behavior unchanged.
- Add browser smoke coverage for the disabled state after request.

## Out of Scope

- Approval cancellation.
- Multiple MCP tool invocation management.
- Backend API changes.

## Validation

- `pnpm validate`
