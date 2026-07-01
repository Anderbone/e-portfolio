# 124 Supervision Disable Report Submit Without Review Request

## Goal

Keep `Submit educational supervisor report` disabled until there is a supervision review request on the page.

## Scope

- Disable `Submit educational supervisor report` when no review requests are listed.
- Keep review request creation and report submission behavior unchanged.
- Add browser smoke coverage for disabled before request creation and enabled after request creation.

## Out of Scope

- Row-specific report submission.
- Backend API changes.
- Supervisor report form fields.

## Validation

- `pnpm validate`
