# 032 ARCP Readiness Dashboard

## Goal

Expose a reviewer-facing ARCP readiness dashboard that consolidates mandatory evidence, exams, certificates, training time, readiness status, and generated timestamp.

## Scope

- Add an ARCP readiness read model in `package/feature/src/compliance`.
- Add `GET /api/v1/arcp/readiness`.
- Add a web route at `/app/arcp/readiness`.
- Extend API and browser smoke coverage.

## Out of Scope

- Full panel evidence package freeze UI.
- Reviewer note authoring.
- New charting/dashboard framework.

## Validation

- `pnpm validate`
