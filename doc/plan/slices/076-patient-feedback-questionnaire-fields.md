# 076 Patient Feedback Questionnaire Fields

## Goal

Capture patient feedback questionnaire answers instead of submitting an empty token response.

## Scope

- Add rating and comment fields to the public patient feedback form.
- Validate submitted rating values at the token API boundary.
- Persist answer metadata with the MSF response form submission.
- Keep bare token submission compatible for existing demo/API paths.
- Cover questionnaire submission in API and browser smoke.

## Out of Scope

- Configurable questionnaire schema.
- Aggregated answer analytics.
- Patient identity capture.

## Validation

- `pnpm validate`
