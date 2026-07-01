# 041 ARCP Panel Assignment Page

## Goal

Let admins assign a reviewer to a scheduled ARCP event and see assignment state.

## Scope

- Add ARCP reviewer assignment type/service/repo support.
- Add `GET /api/v1/arcp/reviewer-assignments` and `POST /api/v1/arcp/reviewer-assignments`.
- Add a web route at `/app/admin/arcp/assignments`.
- Extend API and browser smoke coverage.

## Out of Scope

- Full panel membership management.
- Multi-reviewer balancing.
- Reviewer access-window automation.

## Validation

- `pnpm validate`
