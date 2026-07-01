# 325 - External Identity Links Runtime

## Goal

Add runtime, API, and browser coverage for blueprint `external_identity_links` so local users can be linked to verified external integration identities.

## Scope

- Add an `ExternalIdentityLink` domain type for tenant/user/integration identity mappings.
- Add feature-service helpers to create, verify, and disable external identity links.
- Add repository list/save support backed by `external_identity_links`, with runtime fallback storage.
- Add API routes to list, create, and verify demo hospital external identity links.
- Extend the hospital integration page with external identity link controls and listing.
- Cover the path with service/repo/API tests plus API and browser smoke assertions.

## Validation

- `pnpm typecheck`
- `pnpm build`
- `pnpm test package/feature/src/integration/tests/integration.service.test.ts package/feature/src/integration/tests/integration.repo.test.ts app/api/src/index.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`

## Notes

- The demo link maps the trainee to a deterministic hospital identity and verifies it manually. A future production slice should reconcile inbound identity-provider claims, external user identifiers, and duplicate link resolution.
- External identity links are surfaced on the hospital integration page beside service-account controls because both are integration operations concerns.
