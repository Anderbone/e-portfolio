# 034 ARCP Reviewer Notes Page

## Goal

Let ARCP reviewers record and read notes against the current ARCP event.

## Scope

- Add ARCP reviewer note type/service/repo support.
- Add `GET /api/v1/arcp/reviewer-notes` and `POST /api/v1/arcp/reviewer-notes`.
- Add a web route at `/app/arcp/reviewer-notes`.
- Extend API and browser smoke coverage.

## Out of Scope

- Editing/deleting notes.
- Rich text notes.
- Note visibility permissions beyond storing the visibility value.

## Validation

- `pnpm validate`
