# 169 Assessments External Submit Disabled Hint

## Goal

Explain why external assessor submission is disabled when no active one-time token exists.

## Scope

- Render a short hint when `Submit external assessor form` is disabled.
- Keep assessment request and submission API behavior unchanged.
- Add browser smoke coverage for the disabled hint.

## Out of Scope

- Token regeneration.
- External assessor public pages.
- Backend API changes.

## Validation

- `pnpm validate`
