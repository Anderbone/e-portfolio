# 125 ARCP Outcome Form Stage Action Buttons

## Goal

Make the ARCP outcome form action buttons follow the submit, sign, release workflow order.

## Scope

- Disable `Sign ARCP outcome form` until an outcome form is submitted.
- Disable `Release ARCP outcome form` until the outcome form is signed.
- Disable each action after its stage is complete.
- Add browser smoke coverage for the staged button states.

## Out of Scope

- Backend API changes.
- Row-specific ARCP form actions.
- Changing outcome form fields.

## Validation

- `pnpm validate`
