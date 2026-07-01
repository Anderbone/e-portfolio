# 110 Patient Feedback Selected Contact Summary Invalid Email

## Goal

Show an explicit invalid-email state in the selected patient feedback contact summary when the selected contact email is non-empty but cannot be used for row updates.

## Scope

- Render `Invalid email` in the selected-contact summary when the selected email lacks `@`.
- Keep row update disablement and API validation unchanged.
- Add browser smoke coverage for the invalid-email summary state.

## Out of Scope

- Full RFC email validation.
- Inline row editors.
- Changing recipient persistence.

## Validation

- `pnpm validate`
