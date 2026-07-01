# 324 - Integration Service Accounts Runtime

## Goal

Add runtime, API, and browser coverage for blueprint `integration_service_accounts` so integration credentials are operational instead of schema-only.

## Scope

- Add an `IntegrationServiceAccount` domain type with scoped credentials, token status, rotation timestamp, and active/disabled status.
- Add feature-service helpers to create, rotate, and revoke integration service accounts.
- Add repository list/save support backed by `integration_service_accounts`, with runtime fallback storage.
- Add API routes to list, create, and rotate hospital integration service accounts.
- Extend the hospital integration page with service-account controls and list rows.
- Cover the path with service/repo/API tests plus API and browser smoke assertions.

## Validation

- `pnpm typecheck`
- `pnpm build`
- `pnpm test package/feature/src/integration/tests/integration.service.test.ts package/feature/src/integration/tests/integration.repo.test.ts app/api/src/index.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`

## Notes

- The demo account is a deterministic hospital FHIR service account with read scopes. A future production slice should connect this to encrypted secret storage and real provider OAuth/token rotation.
- The hospital integration dashboard keeps the existing aggregate metrics and now adds account create/rotate controls.
