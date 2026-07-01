# 168 Assessments Disable Request With Existing Request

## Goal

Disable trainee WPBA request creation when a request already exists.

## Scope

- Disable `Send WPBA request` when the assessment page already lists a WPBA request.
- Render a short hint explaining the disabled state.
- Keep assessment request API behavior unchanged.
- Add browser smoke coverage for the disabled state after a request exists.

## Out of Scope

- Multiple-assessor WPBA scheduling.
- Deleting or reopening assessment requests.
- Backend API changes.

## Validation

- `pnpm validate`
