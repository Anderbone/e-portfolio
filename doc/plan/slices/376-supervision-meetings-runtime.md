# 376 - Supervision Meetings Runtime

## Goal

Carry blueprint supervision meeting records through supervision types, service creation, repository persistence, API responses, generated activity linkage, and smoke coverage.

## Scope

- Add a `SupervisionMeeting` feature type.
- Add a service helper for scheduled/completed supervision meetings.
- Generate a locked supervision activity for completed meetings and link it with `activityId`.
- Extend the supervision repository with DB-backed `supervision_meetings` save/list methods and in-memory fallback storage.
- Add runtime store support for supervision meetings.
- Return meetings from the supervision aggregate API and add a create route.
- Extend service, repository, and API smoke coverage for completed meetings.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
