# 375 - Review Request Events Runtime

## Goal

Carry blueprint review request lifecycle events through supervision types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add a `ReviewRequestEvent` feature type.
- Add a service helper for validated review request lifecycle events.
- Extend the supervision repository with DB-backed `review_request_events` save/list methods and in-memory fallback storage.
- Add runtime store support for review request events.
- Add a review request event list API route.
- Record a `sent` event when a review request is created.
- Extend service, repository, and API smoke coverage for review request events.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
