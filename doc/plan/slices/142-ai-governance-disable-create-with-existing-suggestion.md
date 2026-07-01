# 142 AI Governance Disable Create With Existing Suggestion

## Goal

Disable AI suggestion creation once a suggestion already exists.

## Scope

- Disable `Create mapping suggestion` when the page has any AI suggestion.
- Render a short hint explaining the disabled state.
- Keep AI suggestion API behavior unchanged.
- Add browser smoke coverage for the disabled state after suggestion creation.

## Out of Scope

- Suggestion regeneration.
- Bulk AI review.
- Backend API changes.

## Validation

- `pnpm validate`
