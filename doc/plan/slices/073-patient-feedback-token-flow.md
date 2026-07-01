# 073 Patient Feedback Token Flow

## Goal

Accept patient feedback through external tokens instead of only creating synthetic released responses.

## Scope

- Add a runtime API route to create patient feedback invitations with external tokens.
- Add a token submission API route that records anonymous responses and releases the aggregate once the minimum count is met.
- Update the trainee patient feedback page to run invite and token submission actions.
- Cover the token flow in API and browser smoke.

## Out of Scope

- Patient identity capture.
- Durable storage for open patient feedback cycles before release.
- Public unauthenticated patient-facing form UI.

## Validation

- `pnpm validate`
