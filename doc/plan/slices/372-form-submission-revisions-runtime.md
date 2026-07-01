# 372 - Form Submission Revisions Runtime

## Goal

Carry blueprint form submission revision records through assessment types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add a `FormSubmissionRevision` feature type.
- Add a service helper for validated, attributable form submission revision records.
- Extend the assessment repository with DB-backed `form_submission_revisions` save/list methods and in-memory fallback storage.
- Add runtime store support for form submission revisions.
- Add a portfolio-scoped form submission revision list API route.
- Create revision `1` when an external assessment is submitted.
- Extend service, repository, and API smoke coverage for revision history.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
