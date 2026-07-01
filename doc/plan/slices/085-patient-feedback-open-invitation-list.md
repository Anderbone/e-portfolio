# 085 Patient Feedback Open Invitation List

## Goal

Let trainees see persisted outstanding patient feedback invitations after the page reloads.

## Scope

- Add an API route for outstanding patient feedback invitation metadata.
- Reuse existing MSF nomination persistence and omit plaintext tokens from the list route.
- Load open invitations into the trainee patient feedback page on startup.
- Show recipient, status, phone, and expiry for open invitations.
- Keep one-time token links only for newly created or resent invitations.
- Cover API metadata listing and browser reload persistence in smoke tests.

## Out of Scope

- Recovering plaintext tokens after reload.
- Editing already-created nomination contacts.
- Historical invitation audit beyond existing events.

## Validation

- `pnpm validate`
