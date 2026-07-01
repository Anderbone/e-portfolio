# 132 ARCP Action Items Disabled Hint

## Goal

Show a visible hint when no open ARCP action item is waiting for completion.

## Scope

- Render a short disabled-state hint near `Complete open action item`.
- Keep action item API behavior unchanged.
- Add browser smoke coverage for the hint after all open action items are complete.

## Out of Scope

- Row-specific action item completion.
- Backend API changes.
- Action item editing.

## Validation

- `pnpm validate`
