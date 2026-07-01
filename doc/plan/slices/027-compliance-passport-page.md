# 027 Compliance Passport Page

## Goal

Expose a trainee compliance passport route that shows mandatory evidence, certificates, exams, training time, readiness state, and the generated timestamp from the runtime API.

## Scope

- Add a compliance passport service/repo read model in `package/feature/src/compliance`.
- Add `GET /api/v1/portfolios/:id/compliance-passport`.
- Add a trainee web route at `/app/portfolios/demo/compliance`.
- Extend API and browser smoke coverage.

## Out of Scope

- Admin import/migration/retention management pages.
- Full rule-engine backed ARCP readiness calculations.
- New frameworks or storage services.

## Validation

- `pnpm validate`
