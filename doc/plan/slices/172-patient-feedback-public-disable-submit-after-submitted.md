# 172 Patient Feedback Public Disable Submit After Submitted

## Goal

Disable the public patient feedback submit action after that token has been submitted.

## Scope

- Disable `Submit feedback` after a successful public patient feedback submission for the current token.
- Render a short hint explaining the submitted state.
- Keep patient feedback API behavior unchanged.
- Add browser smoke coverage for the disabled state after submission.

## Out of Scope

- Token regeneration.
- Patient feedback report aggregation changes.
- Backend API changes.

## Validation

- `pnpm validate`
