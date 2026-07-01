# 328 - Data Sharing Revocation for Hospital Imported Evidence

## Goal

Revoke imported hospital evidence when the governing data-sharing agreement is disabled.

## Scope

- Add feature-service helpers for disabling data-sharing agreements and marking imported case evidence as revoked.
- Persist the active data-sharing agreement id on imported hospital case activity body metadata.
- Add a repository update path that marks imported cases linked to a disabled agreement as revoked in runtime state and existing DB activity JSON.
- Add an API action to disable a data-sharing agreement and revoke matching imported case evidence.
- Add hospital integration UI controls for disabling an agreement and hospital transfer UI rendering for revoked imported cases.
- Cover the flow through service/repo/API/browser smoke validation.

## Validation

- `pnpm exec vitest run package/feature/src/integration/tests/integration.service.test.ts package/feature/src/integration/tests/integration.repo.test.ts app/api/src/index.test.ts`
- `pnpm typecheck`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`

## Notes

- Revocation is represented as explicit activity body metadata (`dataSharingAgreementStatus`, `revokedAt`, and `revocationReason`) because activity submission status does not include a `revoked` state.
- The DB path updates existing `activities.body_jsonb`; no schema migration is needed for this slice.
