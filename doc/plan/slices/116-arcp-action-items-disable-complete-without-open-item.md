# 116 ARCP Action Items Disable Complete Without Open Item

## Goal

Keep `Complete open action item` disabled until there is an open ARCP action item.

## Scope

- Disable `Complete open action item` when no action item has `open` status.
- Keep action item creation and completion behavior unchanged.
- Add browser smoke coverage for disabled before creation and re-disabled after completion.

## Out of Scope

- Row-specific completion actions.
- Backend API changes.
- Action item assignment changes.

## Validation

- `pnpm validate`
