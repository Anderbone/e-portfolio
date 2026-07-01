# 108 Patient Feedback Selected Contact Summary No Email

## Goal

Show an explicit no-email state in the selected patient feedback contact summary when the selected contact email is blank.

## Scope

- Render `No email` in the selected-contact summary when email is blank.
- Keep selected-contact readiness and update behavior unchanged.
- Add browser smoke coverage for a selected contact without an email.

## Out of Scope

- Email format validation changes.
- Inline row editors.
- Changing recipient persistence.

## Validation

- `pnpm validate`
