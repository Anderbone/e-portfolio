# 109 Patient Feedback Disable Row Update Invalid Selected Email

## Goal

Keep patient feedback invitation row update buttons disabled when the selected contact email is non-empty but not a valid email address.

## Scope

- Add a minimal client-side selected-contact email validity check.
- Keep blank-email behavior unchanged.
- Keep API validation unchanged.
- Add browser smoke coverage for an invalid selected contact email.

## Out of Scope

- Full RFC email validation.
- Inline row editors.
- Changing recipient persistence.

## Validation

- `pnpm validate`
