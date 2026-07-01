# 373 - Form Signatures Runtime

## Goal

Carry blueprint form signature records through assessment types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add a `FormSignature` feature type.
- Add a service helper for validated, hashed form signature records.
- Extend the assessment repository with DB-backed `form_signatures` save/list methods and in-memory fallback storage.
- Add runtime store support for form signatures.
- Add a portfolio-scoped form submission signature list API route.
- Create an author signature when an external assessment is submitted.
- Extend service, repository, and API smoke coverage for signature records.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
