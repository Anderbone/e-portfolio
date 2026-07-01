# 095 Patient Feedback Remove Duplicate Token List

## Goal

Remove the duplicate patient feedback token summary list now that one-time links live on their invitation rows.

## Scope

- Remove the old `patient-feedback-token-links` summary list.
- Keep row-local one-time feedback links.
- Update browser smoke to use row-local links.

## Out of Scope

- Changing token persistence.
- Changing public feedback routes.
- Redesigning the invitation list.

## Validation

- `pnpm validate`
