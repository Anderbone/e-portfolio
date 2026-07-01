# 117 ARCP Profile Prompts Disable Complete Without Open Prompt

## Goal

Keep `Complete open prompt` disabled until there is an open ARCP profile prompt.

## Scope

- Disable `Complete open prompt` when no profile prompt has `open` status.
- Keep prompt creation and completion behavior unchanged.
- Add browser smoke coverage for disabled before creation and re-disabled after completion.

## Out of Scope

- Row-specific prompt actions.
- Backend API changes.
- Notification prompt behavior changes.

## Validation

- `pnpm validate`
