# 038 ARCP Appeal Review Page

## Goal

Let admins review a submitted ARCP appeal and resolve it to an outcome state.

## Scope

- Add ARCP appeal resolution service/repo support.
- Add `POST /api/v1/arcp/appeals/:appealId/resolve`.
- Add a web route at `/app/admin/arcp/appeals`.
- Extend API and browser smoke coverage.

## Out of Scope

- Multi-stage appeal panels.
- Appeal evidence uploads.
- Notifications.

## Validation

- `pnpm validate`
