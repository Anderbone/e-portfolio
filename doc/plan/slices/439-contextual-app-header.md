# 439 - Contextual App Header

## Goal

Make the app shell header match the active product hub instead of always reading as a learner workspace.

## Scope

- Derive the header eyebrow and title from the current primary navigation hub.
- Keep the trainee portfolio title for trainee portfolio pages.
- Add browser smoke coverage for Demo Guide, trainee, and admin header states.

## Non-Goals

- Do not change route handling.
- Do not change page content or data loading.
- Do not replace the local CSS system.

## Validation

- `pnpm validate`
