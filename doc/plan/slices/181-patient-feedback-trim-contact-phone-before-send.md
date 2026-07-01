# 181 Patient Feedback Trim Contact Phone Before Send

## Goal

Trim patient feedback contact phone numbers before sending invite and update payloads.

## Scope

- Submit trimmed contact phone values from patient feedback invite creation, add-invite, and row-update actions.
- Keep phone optional.
- Add browser smoke coverage proving leading/trailing phone whitespace is not sent.

## Out of Scope

- Phone number normalization.
- SMS deliverability validation.
- Backend API changes.

## Validation

- `pnpm validate`
