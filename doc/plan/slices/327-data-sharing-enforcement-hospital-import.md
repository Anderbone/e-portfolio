# 327 - Data Sharing Enforcement for Hospital Import

## Goal

Enforce active data-sharing agreements before hospital case import so the agreement runtime added in slice 326 controls real transfer behavior.

## Scope

- Add a feature-service helper to find an active agreement that permits every required data category.
- Require `deidentified_case_summary`, `case_date_bucket`, and `learning_points` before `/api/v1/hospital/case-transfers/import` can create evidence.
- Return a clear `409` response when no active agreement permits the import categories.
- Disable the direct hospital transfer import button until an active agreement exists.
- Update browser smoke setup so workflow-hub hospital import provisions the agreement first.
- Cover the enforcement through service/API/browser smoke validation.

## Validation

- `pnpm typecheck`
- `pnpm build`
- `pnpm test package/feature/src/integration/tests/integration.service.test.ts app/api/src/index.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`

## Notes

- The demo agreement still has to be created manually through the hospital integration page/API; the import route now treats it as an actual prerequisite.
- Future slices should attach the agreement id to persisted provenance records, not only the workflow event payload.
