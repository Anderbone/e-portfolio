# 370 - Assessment Case Links Runtime

## Goal

Carry clinical WPBA case-log linkage through feature types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add an `AssessmentCaseLink` feature type.
- Add a service helper to create validated assessment case links.
- Extend the assessment repository with DB-backed `assessment_case_links` save/list methods and in-memory fallback storage.
- Add runtime store support for assessment case links.
- Automatically create a case link when an assessment request references a case-log activity.
- Add an assessment request case-link API route.
- Extend service, repository, and API smoke coverage for linked case-log evidence.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
