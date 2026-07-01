# 088 Patient Feedback Edit Open Invitation Contact

## Goal

Let trainees correct contact details on an outstanding patient feedback invitation without cancelling and recreating it.

## Scope

- Add runtime/DB-backed MSF repo support for updating one invited patient feedback nomination contact.
- Add an API route that accepts one replacement contact for an outstanding nomination.
- Record a platform event for contact updates.
- Add a trainee UI action that updates an open invitation from the last contact row.
- Cover API/browser smoke for edited email and phone details.

## Out of Scope

- Editing responded or cancelled nominations.
- Inline per-row edit forms.
- Reissuing a token automatically after contact edit.

## Validation

- `pnpm validate`
