# 377 - Supervision Meeting Attendees Runtime

## Goal

Carry blueprint supervision meeting attendee records through supervision types, service creation, repository persistence, API responses, child listing, and smoke coverage.

## Scope

- Add a `SupervisionMeetingAttendee` feature type.
- Add a service helper for validated attendee role and attendance status creation.
- Extend the supervision repository with DB-backed `supervision_meeting_attendees` save/list methods and in-memory fallback storage.
- Add runtime store support for supervision meeting attendees.
- Create trainee and supervisor attendance rows when the demo supervision meeting is completed.
- Add `/api/v1/supervision-meetings/:id/attendees`.
- Extend service, repository, and API smoke coverage for meeting attendees.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
