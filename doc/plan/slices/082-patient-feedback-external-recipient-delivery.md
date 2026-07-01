# 082 Patient Feedback External Recipient Delivery

## Goal

Make resent patient feedback links addressable to the external rater, not only the trainee user who triggered the resend.

## Scope

- Add first-class notification recipient fields for email, phone, and display name.
- Persist recipient routing through the existing notification `metadata_jsonb`.
- Populate patient feedback resend notifications with the rater email.
- Show the recipient target in the notification centre.
- Cover API and browser smoke for the routed patient feedback resend email target.

## Out of Scope

- Provider-specific email/SMS sending.
- Adding phone capture to patient feedback nominations.
- A separate outbound message table.

## Validation

- `pnpm validate`
