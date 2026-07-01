# 367 - Assessment Request Detail Fields Runtime

## Goal

Carry the blueprint assessment request detail fields through assessment request creation, persistence, API responses, and smoke coverage.

## Scope

- Add optional assessment request fields for placement, case-log activity, assessor user, assessor role label, request message, and due date.
- Extend `createAssessmentRequest` so callers can populate those fields without breaking existing flows.
- Extend DB-backed assessment request insert/list/select adapters for the detail columns.
- Populate stable demo defaults from runtime placement/case-log data in `/api/v1/assessment-requests`.
- Extend service, repository, and API smoke coverage for assessment request detail metadata.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
