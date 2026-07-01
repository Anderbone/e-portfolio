# 035 ARCP Outcome Form Page

## Goal

Expose the current ARCP outcome form state to reviewers.

## Scope

- Add an ARCP outcome form read model in `package/feature/src/arcp`.
- Add `GET /api/v1/arcp/outcome-form`.
- Add a web route at `/app/arcp/outcome-form`.
- Extend API and browser smoke coverage.

## Out of Scope

- Splitting the existing demo acknowledge action into separate submit/sign/release commands.
- Editing outcome codes.
- Appeal workflow UI.

## Validation

- `pnpm validate`
