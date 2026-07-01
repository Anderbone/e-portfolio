# 115 AI Governance Disable Accept Without Pending Suggestion

## Goal

Keep the AI governance accept action disabled until there is a pending AI suggestion.

## Scope

- Disable `Accept first pending suggestion` when no pending suggestion exists.
- Keep suggestion creation and acceptance behavior unchanged.
- Add browser smoke coverage for disabled before creation and re-disabled after acceptance.

## Out of Scope

- Row-specific AI suggestion actions.
- Backend API changes.
- AI model behavior changes.

## Validation

- `pnpm validate`
