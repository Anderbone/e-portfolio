# 119 ARCP Appeal Review Disable Resolve Without Submitted Appeal

## Goal

Keep `Resolve submitted appeal` disabled until there is a submitted ARCP appeal.

## Scope

- Disable `Resolve submitted appeal` when no appeal has `submitted` status.
- Keep appeal submission and resolution behavior unchanged.
- Add browser smoke coverage for disabled before appeal submission and after resolution.

## Out of Scope

- Row-specific appeal resolution actions.
- Backend API changes.
- Appeal outcome changes.

## Validation

- `pnpm validate`
