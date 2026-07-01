# 180 Patient Feedback Trim Contact Email Before Send

## Goal

Trim patient feedback contact emails before sending invite and update payloads.

## Scope

- Submit trimmed contact email values from patient feedback invite creation, add-invite, and row-update actions.
- Keep existing email readiness validation.
- Add browser smoke coverage proving leading/trailing email whitespace is not sent.

## Out of Scope

- Phone number normalization.
- Email deliverability validation beyond the existing `@` check.
- Backend API changes.

## Validation

- `pnpm validate`
