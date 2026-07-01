# 040 ARCP Scheduling Page

## Goal

Let admins schedule an ARCP event and view scheduled review dates without relying on demo workflow shortcuts.

## Scope

- Add ARCP event list/save repo support.
- Add `GET /api/v1/arcp/events` and `POST /api/v1/arcp/events`.
- Add a web route at `/app/admin/arcp/schedule`.
- Extend API and browser smoke coverage.

## Out of Scope

- Bulk scheduling.
- Panel assignment.
- Notification delivery.

## Validation

- `pnpm validate`
