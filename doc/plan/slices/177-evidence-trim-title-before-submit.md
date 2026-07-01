# 177 Evidence Trim Title Before Submit

## Goal

Trim evidence titles before submission.

## Scope

- Submit `title.trim()` from the evidence form.
- Keep the existing blank-title disabled state.
- Add browser smoke coverage proving leading/trailing title whitespace is not saved.

## Out of Scope

- Summary trimming.
- Evidence type selection.
- Backend API changes.

## Validation

- `pnpm validate`
