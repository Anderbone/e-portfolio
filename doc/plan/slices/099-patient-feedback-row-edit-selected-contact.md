# 099 Patient Feedback Row Edit Selected Contact

## Goal

Make patient feedback row contact edits use an explicitly selected contact form row instead of implicitly using the last contact row.

## Scope

- Add a minimal way to choose which contact form row feeds a row update.
- Keep the existing invitation row update API.
- Add browser smoke coverage for updating from a selected non-last contact row.

## Out of Scope

- Inline row editors.
- Bulk contact editing.
- Changing nomination persistence.

## Validation

- `pnpm validate`
