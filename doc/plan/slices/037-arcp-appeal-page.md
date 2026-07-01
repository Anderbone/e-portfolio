# 037 ARCP Appeal Page

## Goal

Let trainees submit an appeal intent for a released or acknowledged ARCP outcome.

## Scope

- Add ARCP appeal type/service/repo support.
- Add `GET /api/v1/arcp/appeals` and `POST /api/v1/arcp/appeals`.
- Add a web route at `/app/portfolios/demo/arcp/appeal`.
- Extend API and browser smoke coverage.

## Out of Scope

- Appeal resolution workflow.
- Appeal evidence uploads.
- Multi-step appeal forms.

## Validation

- `pnpm validate`
