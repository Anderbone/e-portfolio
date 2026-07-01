# 182 Patient Feedback Public Trim Comment Before Submit

## Goal

Trim public patient feedback comments before submit.

## Scope

- Submit `comment.trim()` from the public patient feedback form.
- Keep comment optional.
- Add browser smoke coverage proving leading/trailing comment whitespace is not sent.

## Out of Scope

- Comment required validation.
- Patient feedback report aggregation changes.
- Backend API changes.

## Validation

- `pnpm validate`
