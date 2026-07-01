# 091 Patient Feedback Row Resend Retry

## Goal

Let trainees retry a failed patient feedback resend delivery without leaving the invitation row.

## Scope

- Reuse the existing notification retry API.
- Find failed `patient_feedback.link_resent` notifications by invitation nomination id.
- Show a retry action only on rows with failed resend delivery.
- Cover browser smoke for failed-row retry back to pending.

## Out of Scope

- New retry APIs.
- Provider-specific retry scheduling.
- Full delivery history expansion on the invitation row.

## Validation

- `pnpm validate`
