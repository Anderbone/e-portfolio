# 087 Patient Feedback Add Invitation To Open Cycle

## Goal

Let trainees add a replacement patient feedback recipient to the active collecting cycle after cancelling one invitation.

## Scope

- Read the latest open patient feedback cycle from runtime/DB-backed MSF repo paths.
- Insert one new patient feedback nomination into that existing cycle.
- Add an API route that accepts a single replacement contact and returns a one-time token.
- Add a trainee UI action that appends the last entered contact to the open cycle.
- Cover API/browser smoke for cancel-then-add replacement invitation.

## Out of Scope

- Editing existing nomination contacts.
- Automatically choosing replacement recipients.
- Changing cycle minimum-response rules.

## Validation

- `pnpm validate`
