# 140 Import Disable Read Only When Enabled

## Goal

Disable read-only migration mode enablement once read-only mode is already active.

## Scope

- Disable `Enable read-only migration mode` when the portfolio migration state is `read_only`.
- Render a short hint explaining the disabled state.
- Keep read-only API behavior unchanged.
- Add browser smoke coverage for the disabled state after enablement.

## Out of Scope

- Turning read-only mode off.
- Migration policy management.
- Backend API changes.

## Validation

- `pnpm validate`
