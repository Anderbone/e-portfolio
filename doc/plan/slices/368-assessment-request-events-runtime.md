# 368 - Assessment Request Events Runtime

## Goal

Carry blueprint assessment request lifecycle events through feature types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add an `AssessmentRequestEvent` feature type and service helper.
- Extend the assessment repository with DB-backed `assessment_request_events` save/list methods and in-memory fallback storage.
- Add runtime store support for assessment request events.
- Record `created` and `submitted` events in the assessment request API flow.
- Add `/api/v1/assessment-requests/:id/events` for lifecycle event reads.
- Extend service, repository, and API smoke coverage for request events.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
