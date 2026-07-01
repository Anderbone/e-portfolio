# 131 ARCP Appeal Review Disabled Hint

## Goal

Show a visible hint when no submitted ARCP appeal is waiting for resolution.

## Scope

- Render a short disabled-state hint near `Resolve submitted appeal`.
- Keep appeal resolution API behavior unchanged.
- Add browser smoke coverage for the hint before and after appeal resolution.

## Out of Scope

- Appeal reassignment.
- Appeal edit or withdrawal actions.
- Backend API changes.

## Validation

- `pnpm validate`
