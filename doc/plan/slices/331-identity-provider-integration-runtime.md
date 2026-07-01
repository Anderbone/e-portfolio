# 331 - Identity Provider Integration Runtime

## Goal

Add the Phase 10 identity-provider integration path so an OIDC/SAML/OAuth provider can be registered, linked to a portfolio user, and synchronized with integration audit state.

## Scope

- Add an `IntegrationConnection` feature type and service helper with identity-provider protocol validation.
- Add runtime and DB-backed repository support for `integration_connections` list/save operations.
- Seed a stable demo OIDC identity-provider connection for DB-backed flows.
- Add API routes to create the demo IdP connection, link the trainee by verified OIDC subject, and record a user sync run.
- Extend the hospital integration page with IdP connection/link/sync controls plus connection rows and dashboard counts.
- Cover the flow through service/repo/API/browser smoke validation.

## Validation

- `pnpm typecheck`
- `pnpm exec vitest run package/feature/src/integration/tests/integration.service.test.ts package/feature/src/integration/tests/integration.repo.test.ts app/api/src/index.test.ts package/db/src/seed.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`

## Notes

- The IdP link is stored in `external_identity_links` with `external_identifier_type = oidc_sub`, matching the blueprint table rather than adding a parallel identity table.
- User synchronization is represented as an `integration_sync_runs` row with `sync_type = users`.
