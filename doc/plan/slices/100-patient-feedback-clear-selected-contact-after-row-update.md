# 100 Patient Feedback Clear Selected Contact After Row Update

## Goal

Clear the selected patient feedback contact row after a successful invitation row update so the selection cannot accidentally drive a later row edit.

## Scope

- Clear the selected contact row only after a successful row contact update.
- Keep the existing fallback behavior when no contact row is selected.
- Add browser smoke coverage proving the selected-row indicator clears after update.

## Out of Scope

- Inline row editors.
- Changing the invitation update API.
- Bulk contact operations.

## Validation

- `pnpm validate`
