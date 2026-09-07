# 438 - Primary Nav Active State

## Goal

Make the primary sidebar show the current product hub instead of always highlighting Demo Guide.

## Scope

- Compute the active primary navigation item from the current path.
- Keep the seven-hub navigation model unchanged.
- Add browser smoke coverage for Demo Guide, trainee, and admin active states.

## Non-Goals

- Do not introduce a router dependency.
- Do not expand primary navigation.
- Do not change page routes or data loading.

## Validation

- `pnpm validate`
