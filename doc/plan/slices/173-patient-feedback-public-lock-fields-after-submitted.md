# 173 Patient Feedback Public Lock Fields After Submitted

## Goal

Lock public patient feedback fields after that token has been submitted.

## Scope

- Disable the communication rating and comment inputs after a successful public patient feedback submission for the current token.
- Keep patient feedback API behavior unchanged.
- Add browser smoke coverage for the locked fields after submission.

## Out of Scope

- Token regeneration.
- Patient feedback report aggregation changes.
- Backend API changes.

## Validation

- `pnpm validate`
