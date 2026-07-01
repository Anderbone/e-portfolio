# 096 Patient Feedback Clear Row Link After Contact Edit

## Goal

Clear a patient feedback row's one-time link after its contact details are edited, so trainees do not share a stale link for the previous recipient.

## Scope

- Clear the row-local token when a contact update replaces an invitation row.
- Keep resend as the path that returns a fresh one-time link for the corrected recipient.
- Add browser smoke coverage for edit-after-link behavior.

## Out of Scope

- Changing token hashing or persistence.
- Changing resend notification delivery.
- Adding new invitation status values.

## Validation

- `pnpm validate`
