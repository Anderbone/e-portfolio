# 332 - FHIR SMART Launch Runtime

## Goal

Add SMART-on-FHIR launch support for the hospital/EHR integration runtime without storing raw patient records.

## Scope

- Add typed SMART launch sessions and FHIR source resource references to the integration feature.
- Build service helpers for SMART authorization URL creation, callback authorization, and hashed FHIR source reference capture.
- Persist SMART launch events through integration webhook storage and source references through `source_resource_references`, with runtime fallbacks.
- Expose API routes for creating a SMART EHR connection, starting launch, completing callback, and capturing a FHIR `DocumentReference` source reference with `Provenance` metadata.
- Add hospital integration UI controls, dashboard counts, and list rows for SMART sessions and FHIR source references.
- Extend seed data, API tests, integration tests, API smoke, and browser smoke.

## Validation

- `pnpm typecheck`
- `pnpm --filter @eportfolio/feature test -- integration.service.test.ts integration.repo.test.ts`
- `pnpm --filter @eportfolio/api test -- index.test.ts`
- `pnpm smoke`
- `pnpm validate`
