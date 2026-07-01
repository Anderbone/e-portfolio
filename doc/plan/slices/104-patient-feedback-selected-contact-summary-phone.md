# 104 Patient Feedback Selected Contact Summary Phone

## Goal

Include the selected patient feedback contact phone in the invitation row update summary.

## Scope

- Extend the selected-contact summary to show phone when present.
- Keep the selected-contact guard and update behavior unchanged.
- Add browser smoke coverage for the phone value in the selected-contact summary.

## Out of Scope

- Formatting phone numbers.
- Inline row editors.
- Changing recipient persistence.

## Validation

- `pnpm validate`
