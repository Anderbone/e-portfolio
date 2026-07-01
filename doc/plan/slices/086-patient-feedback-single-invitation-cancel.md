# 086 Patient Feedback Single Invitation Cancel

## Goal

Allow one incorrect or outdated patient feedback invitation to be cancelled without cancelling the whole active patient feedback cycle.

## Scope

- Add repo support to cancel one invited patient feedback nomination.
- Add a nomination-level cancel API route.
- Record a platform event for the single-invitation cancellation.
- Add trainee UI controls on open patient feedback invitations.
- Keep the remaining invitations visible and active.
- Cover API and browser smoke for cancelling only one invitation.

## Out of Scope

- Reopening cancelled invitations.
- Cancelling already-responded nominations.
- Recomputing cycle minimum-response requirements.

## Validation

- `pnpm validate`
