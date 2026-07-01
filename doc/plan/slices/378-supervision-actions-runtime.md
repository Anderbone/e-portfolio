# 378 - Supervision Actions Runtime

## Goal

Carry blueprint supervision action records through supervision types, service creation, repository persistence, API responses, child listing, and smoke coverage.

## Scope

- Add a `SupervisionAction` feature type.
- Add a service helper for validated action creation, status defaults, due-date normalization, assignee, and linked PDP item fields.
- Extend the supervision repository with DB-backed `supervision_actions` save/list methods and in-memory fallback storage.
- Add runtime store support for supervision actions.
- Create a follow-up action when the demo supervision meeting is completed.
- Add `/api/v1/supervision-meetings/:id/actions`.
- Extend service, repository, and API smoke coverage for supervision actions.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
