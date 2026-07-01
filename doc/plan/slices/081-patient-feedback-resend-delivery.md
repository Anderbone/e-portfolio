# 081 Patient Feedback Resend Delivery

## Goal

Represent resent patient feedback links in the existing notification channel pipeline.

## Scope

- Create a `patient_feedback.link_resent` notification when a nomination is reissued.
- Include the refreshed public patient feedback link in the notification body.
- Reuse existing notification templates, preferences, channel fan-out, and delivery status handling.
- Refresh the trainee notification centre after resending from the patient feedback page.
- Cover in-app, email, and SMS notification fan-out in API smoke and in-app visibility in browser smoke.

## Out of Scope

- A new external recipient delivery model for patient email addresses.
- Provider-specific email/SMS integration.
- Resend throttling or rate limits.

## Validation

- `pnpm validate`
