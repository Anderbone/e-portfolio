# 078 Patient Feedback Token Lifecycle

## Goal

Guard patient feedback tokens with lifecycle controls instead of leaving them valid indefinitely.

## Scope

- Add expiry metadata to issued patient feedback nominations.
- Reject expired patient feedback tokens.
- Reject submissions against non-collecting or cancelled patient feedback cycles.
- Add a cancel API action and trainee-page cancel button for open patient feedback invitations.
- Cover expired, cancelled, and still-valid token paths in API/browser smoke.

## Out of Scope

- Reminder or resend scheduling.
- Custom expiry settings UI.
- Token audit history beyond existing platform events.

## Validation

- `pnpm validate`
