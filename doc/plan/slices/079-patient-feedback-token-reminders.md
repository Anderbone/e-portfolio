# 079 Patient Feedback Token Reminders

## Goal

Surface outstanding patient feedback invitations in the existing reminder workflow.

## Scope

- List outstanding invited patient feedback nominations from runtime or DB-backed MSF repo state.
- Generate `patient_feedback.response_reminder` notifications through the existing reminder endpoint.
- Reuse existing notification fan-out, templates, delivery, and task mapping.
- Show patient feedback reminders on the reminders page.
- Cover outstanding patient feedback reminders in API and browser smoke.

## Out of Scope

- Resending token links by email/SMS.
- Public reminder landing pages.
- Reminder throttling beyond existing duplicate notification filtering.

## Validation

- `pnpm validate`
