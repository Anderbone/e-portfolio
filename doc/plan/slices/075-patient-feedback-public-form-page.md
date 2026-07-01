# 075 Patient Feedback Public Form Page

## Goal

Let a patient open a feedback token link in the browser and submit feedback outside the trainee app shell.

## Scope

- Add a public `/patient-feedback/:token` web route.
- Render a minimal patient feedback form that posts to the existing token submission API.
- Show generated patient feedback form links on the trainee patient feedback page.
- Update browser smoke to submit both patient responses through public token pages.

## Out of Scope

- Patient identity capture.
- Rich questionnaire fields.
- Token expiry and resend management.

## Validation

- `pnpm validate`
