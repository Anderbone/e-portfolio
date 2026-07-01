# 382 - MSF Response Detail Fields Runtime

## Goal

Carry blueprint MSF response detail fields through MSF types, service creation, repository persistence, runtime state, API responses, and smoke coverage.

## Scope

- Add `formSubmissionId`, `isSelfAssessment`, and `submittedAt` to `MsfResponse`.
- Return those fields from `submitMsfResponse`, defaulting self-assessment to `false` and submitted timestamp to now.
- Persist response detail fields in DB-backed single-response and released-report batch paths.
- Hydrate response detail fields from token lookup response reads.
- Use the response-owned form submission id in patient-feedback token submission.
- Extend service, repository, and API smoke coverage for response detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
