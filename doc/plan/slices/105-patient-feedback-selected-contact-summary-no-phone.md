# 105 Patient Feedback Selected Contact Summary No Phone

## Goal

Show an explicit no-phone state in the selected patient feedback contact summary when the selected contact has no phone.

## Scope

- Render `No phone` in the selected-contact summary when phone is blank.
- Keep selected-contact update behavior unchanged.
- Add browser smoke coverage for a selected contact without a phone.

## Out of Scope

- Phone formatting.
- Phone validation changes.
- Inline row editors.

## Validation

- `pnpm validate`
