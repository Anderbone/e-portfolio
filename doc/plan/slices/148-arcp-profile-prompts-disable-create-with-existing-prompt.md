# 148 ARCP Profile Prompts Disable Create With Existing Prompt

## Goal

Disable ARCP profile prompt creation once a profile prompt already exists.

## Scope

- Disable `Create profile prompts` when the page has any profile prompt.
- Render a short hint explaining the disabled state.
- Keep profile prompt API behavior unchanged.
- Add browser smoke coverage for the disabled state after prompt creation.

## Out of Scope

- Prompt regeneration.
- Prompt editing.
- Backend API changes.

## Validation

- `pnpm validate`
