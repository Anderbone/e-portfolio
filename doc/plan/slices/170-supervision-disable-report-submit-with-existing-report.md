# 170 Supervision Disable Report Submit With Existing Report

## Goal

Disable supervision report submission when a report already exists.

## Scope

- Disable `Submit educational supervisor report` when the page already lists a supervisor report.
- Render a short hint explaining the disabled state.
- Keep supervision report API behavior unchanged.
- Add browser smoke coverage for the disabled state after a report exists.

## Out of Scope

- Multiple ESR cycles.
- Reopening or deleting supervisor reports.
- Backend API changes.

## Validation

- `pnpm validate`
