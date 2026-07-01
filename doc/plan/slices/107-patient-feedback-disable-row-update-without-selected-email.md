# 107 Patient Feedback Disable Row Update Without Selected Email

## Goal

Disable patient feedback invitation row update buttons when the selected contact row has no email.

## Scope

- Treat a selected contact row with a blank email as not ready for row updates.
- Keep the existing API validation as the safety fallback.
- Add browser smoke coverage proving blank selected email disables row update and a filled email enables it.

## Out of Scope

- Email format validation changes.
- Inline row editors.
- Changing the invitation update API.

## Validation

- `pnpm validate`
