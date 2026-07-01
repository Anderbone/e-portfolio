# 101 Patient Feedback Require Selected Contact For Row Update

## Goal

Require an explicitly selected patient feedback contact row before updating an invitation row, so row edits never silently use the last contact row.

## Scope

- Stop row updates when no contact row is selected.
- Show a minimal status message telling the trainee to select a contact row first.
- Add browser smoke coverage for blocked no-selection updates and successful selected-row updates.

## Out of Scope

- Inline row editors.
- Changing the invitation update API.
- Bulk contact operations.

## Validation

- `pnpm validate`
