# 137 Supervision Disable Review Request With Existing Request

## Goal

Disable ESR review request creation once a review request already exists.

## Scope

- Disable `Request ESR review` when the page has any review request.
- Render a short hint explaining the disabled state.
- Keep review request API behavior unchanged.
- Add browser smoke coverage for the disabled state after request creation.

## Out of Scope

- Multiple ESR review cycles.
- Review request cancellation.
- Backend API changes.

## Validation

- `pnpm validate`
