# 136 ARCP Checks Disable Generate With Existing Checks

## Goal

Disable ARCP preparation check generation once checks exist.

## Scope

- Disable `Generate checks` when the page has preparation checks.
- Render a short hint explaining the disabled state.
- Keep readiness generation API behavior unchanged.
- Add browser smoke coverage for the disabled state after generation.

## Out of Scope

- Regeneration workflow.
- Readiness report deletion.
- Backend API changes.

## Validation

- `pnpm validate`
