# 098 Patient Feedback Row Resend Status Current Recipient

## Goal

Keep patient feedback row resend delivery status and history scoped to the row's current recipient after contact edits.

## Scope

- Filter row resend delivery status to notifications for the current row recipient.
- Keep historical notification rows unchanged.
- Add browser smoke coverage for editing after a resend.

## Out of Scope

- Deleting old notifications.
- Changing delivery retry behavior.
- Adding new backend state.

## Validation

- `pnpm validate`
