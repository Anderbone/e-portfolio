# 106 Patient Feedback Disable Row Update Without Selected Contact

## Goal

Disable patient feedback invitation row update buttons until a contact row is selected.

## Scope

- Disable row update buttons when `selectedContactIndex` is null.
- Keep the existing guard and hint as a safety fallback.
- Add browser smoke coverage proving the button is disabled before selection and enabled after selection.

## Out of Scope

- Inline row editors.
- Changing the invitation update API.
- Changing resend or cancel buttons.

## Validation

- `pnpm validate`
