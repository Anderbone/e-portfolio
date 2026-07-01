# 158 MSF Disable Release With Existing Report

## Goal

Disable anonymised MSF report release when a released report already exists.

## Scope

- Disable `Release anonymised MSF report` when the trainee already has a released MSF report.
- Render a short hint explaining the disabled state.
- Keep MSF release API behavior unchanged.
- Add browser smoke coverage for the disabled state after releasing the report.

## Out of Scope

- Additional MSF cycle management.
- Reopening or revoking released reports.
- Backend API changes.

## Validation

- `pnpm validate`
