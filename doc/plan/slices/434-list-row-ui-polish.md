# 434 - List Row UI Polish

## Goal

Make list-heavy operational pages easier to scan.

## Scope

- Add one shared list-row treatment for existing ordered-list rows.
- Keep current row text, test IDs, and component structure unchanged.
- Preserve the local shadcn-like CSS system instead of adding another UI library.

## Non-Goals

- Do not introduce a table/grid dependency.
- Do not rewrite every list component.
- Do not change row data contracts.

## Validation

- `pnpm validate`
