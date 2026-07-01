# 178 Evidence Trim Summary Before Submit

## Goal

Trim evidence summaries before submission.

## Scope

- Submit `summary.trim()` from the evidence form.
- Keep summary optional.
- Add browser smoke coverage proving leading/trailing summary whitespace is not saved.

## Out of Scope

- Summary required validation.
- Evidence type selection.
- Backend API changes.

## Validation

- `pnpm validate`
