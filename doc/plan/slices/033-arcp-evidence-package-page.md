# 033 ARCP Evidence Package Page

## Goal

Expose a reviewer-facing ARCP evidence package page that shows the frozen package behind the ARCP outcome.

## Scope

- Add an ARCP evidence package read model in `package/feature/src/arcp`.
- Add `GET /api/v1/arcp/evidence-package`.
- Add a web route at `/app/arcp/evidence-package`.
- Extend API and browser smoke coverage.

## Out of Scope

- Separate admin confirmation workflow for draft packages.
- Reviewer note authoring.
- Package regeneration.

## Validation

- `pnpm validate`
