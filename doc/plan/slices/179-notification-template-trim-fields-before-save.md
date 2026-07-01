# 179 Notification Template Trim Fields Before Save

## Goal

Trim notification template subject and body before save.

## Scope

- Save `subjectTemplate.trim()` and `bodyTemplate.trim()` from the notification template editor.
- Keep the existing blank-field disabled state.
- Add browser smoke coverage proving leading/trailing whitespace is not saved.

## Out of Scope

- Template syntax validation.
- Multi-template batch edits.
- Backend API changes.

## Validation

- `pnpm validate`
