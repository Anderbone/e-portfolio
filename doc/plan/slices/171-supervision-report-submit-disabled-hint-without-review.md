# 171 Supervision Report Submit Disabled Hint Without Review

## Goal

Explain why supervision report submission is disabled before a review request exists.

## Scope

- Render a short hint when `Submit educational supervisor report` is disabled because there is no ESR review request.
- Keep supervision report API behavior unchanged.
- Add browser smoke coverage for the disabled hint.

## Out of Scope

- Multiple ESR cycles.
- Changing review request creation behavior.
- Backend API changes.

## Validation

- `pnpm validate`
