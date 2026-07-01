# 090 Patient Feedback Row Resend Delivery Status

## Goal

Show trainees whether each open patient feedback invitation row has a resent link pending, delivered, unread, or failed.

## Scope

- Reuse loaded trainee notifications for `patient_feedback.link_resent`.
- Match resend notifications to invitation rows by nomination `resourceId`.
- Render the row's resend delivery status in the open invitation list.
- Cover browser smoke for the edited-row resend status.

## Out of Scope

- New notification APIs.
- Delivery history expansion per row.
- Manual retry controls from the invitation row.

## Validation

- `pnpm validate`
