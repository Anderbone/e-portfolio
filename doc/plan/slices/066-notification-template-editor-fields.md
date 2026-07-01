# 066 Notification Template Editor Fields

## Goal

Let admins edit arbitrary notification template subject, body, and status values.

## Scope

- Replace the fixed ARCP template action with template selector/editor fields.
- Save selected template edits through the existing admin template API.
- Update browser smoke to use the editor fields.

## Out of Scope

- Rich template preview.
- Template version history.
- Per-role or per-organisation overrides.

## Validation

- `pnpm validate`
