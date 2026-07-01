# 374 - Review Request Detail Fields Runtime

## Goal

Carry blueprint review request detail fields through supervision types, service creation, repository persistence, API responses, and smoke coverage.

## Scope

- Extend `ReviewRequest` with placement, review period, and linked form submission fields.
- Extend the review request service helper to preserve those fields.
- Extend the supervision repository with DB-backed select/insert support for `placement_id`, `review_period_id`, and `form_submission_id`.
- Keep runtime review request state synchronized when DB writes succeed or fall back.
- Populate demo review requests from the current case-log activity and submitted assessment form.
- Extend service, repository, and API smoke coverage for the added fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
