# 102 Patient Feedback Row Update Selection Hint

## Goal

Show a clear hint near patient feedback invitation row update actions when no contact row is selected.

## Scope

- Render a minimal message telling the trainee to select a contact row before updating invitations.
- Keep the explicit guard added in slice 101.
- Add browser smoke coverage for the visible hint and its disappearance after selecting a contact row.

## Out of Scope

- Disabling buttons.
- Inline row editors.
- Changing the invitation update API.

## Validation

- `pnpm validate`
