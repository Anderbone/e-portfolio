# 039 ARCP Action Items Page

## Goal

Let reviewers/admins create and complete ARCP follow-up action items for the latest ARCP event.

## Scope

- Add ARCP action item type/service/repo support.
- Add `GET /api/v1/arcp/action-items`, `POST /api/v1/arcp/action-items`, and `POST /api/v1/arcp/action-items/:actionItemId/complete`.
- Add a web route at `/app/arcp/action-items`.
- Extend API and browser smoke coverage.

## Out of Scope

- Recurring actions.
- Notification/reminder delivery.
- PDP linking UI.

## Validation

- `pnpm validate`
