# 042 ARCP Access Window Page

## Goal

Let admins grant and revoke time-limited ARCP reviewer access windows for a scheduled review.

## Scope

- Add ARCP access-window runtime and DB-backed repo support.
- Add `GET /api/v1/arcp/access-windows`, `POST /api/v1/arcp/access-windows`, and `POST /api/v1/arcp/access-windows/:windowId/revoke`.
- Add a web route at `/app/admin/arcp/access-windows`.
- Extend API and browser smoke coverage.

## Out of Scope

- Automatic grant creation from every reviewer assignment.
- Permission matrix editing.
- Background expiry jobs.

## Validation

- `pnpm validate`
