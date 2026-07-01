# 083 Patient Feedback Contact Entry

## Goal

Let trainees enter patient feedback recipient contact details before creating token invitations.

## Scope

- Accept patient feedback contacts in the invite API.
- Validate at least two contact emails for patient feedback collection.
- Store optional patient phone numbers on nominations through existing metadata.
- Show editable patient email/phone fields on the trainee patient feedback page.
- Return created nomination contact details so links can be checked against recipients.
- Cover custom contact creation and resend routing in API/browser smoke.

## Out of Scope

- Dynamic add/remove contact rows.
- Provider-specific email/SMS delivery.
- Complex email or phone validation beyond the API boundary checks.

## Validation

- `pnpm validate`
