# 326 - Data Sharing Agreements Runtime

## Goal

Add runtime, API, and browser coverage for blueprint `data_sharing_agreements` so integration data-sharing rules are operational instead of schema-only.

## Scope

- Add a `DataSharingAgreement` domain type for tenant-level source/target organisation sharing rules.
- Add feature-service helpers to create agreements and evaluate whether a data category can be shared on a date.
- Add repository list/save support backed by `data_sharing_agreements`, with runtime fallback storage.
- Add API routes to list and create demo hospital data sharing agreements.
- Extend the hospital integration page with data-sharing agreement controls and listing.
- Cover the path with service/repo/API tests plus API and browser smoke assertions.

## Validation

- `pnpm typecheck`
- `pnpm build`
- `pnpm test package/feature/src/integration/tests/integration.service.test.ts package/feature/src/integration/tests/integration.repo.test.ts app/api/src/index.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`

## Notes

- The demo agreement permits de-identified educational case data and explicitly prohibits direct identifiers. A future production slice should enforce these agreements before hospital imports and webhook processing.
- Agreement state is surfaced on the hospital integration page alongside service accounts and external identity links because all three are integration operations controls.
