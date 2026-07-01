# 043 ARCP Preparation Checks Page

## Goal

Let reviewers/admins generate and review ARCP preparation checks before freezing the evidence package.

## Scope

- Add ARCP preparation check type/service/repo support.
- Add `GET /api/v1/arcp/preparation-checks` and `POST /api/v1/arcp/preparation-checks`.
- Add a web route at `/app/arcp/preparation-checks`.
- Extend API and browser smoke coverage.

## Out of Scope

- Background scheduled check generation.
- Editable check rule configuration.
- Full profile/folder data quality remediation workflows.

## Validation

- `pnpm validate`
