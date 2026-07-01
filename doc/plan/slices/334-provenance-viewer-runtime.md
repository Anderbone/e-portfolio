# 334 - Provenance Viewer Runtime

## Goal

Expose provenance records to authorised portfolio users without revealing raw patient identifiers.

## Scope

- Add a typed provenance read model for integration provenance records.
- Add runtime-derived provenance records for imported hospital cases, LMS attendance, HR placement syncs, and SMART/FHIR source references.
- Add DB-backed provenance selectors over `provenance_records` scoped to a portfolio or target activity.
- Add API routes for portfolio-wide and activity-level provenance reads.
- Render activity-level provenance summaries in the trainee timeline.
- Add a portfolio provenance viewer panel with source system, source resource type, hash prefix, recorded date, and raw identifier storage status.
- Refresh activities and provenance after hospital import workflow actions.
- Extend repo/API/browser smoke coverage.

## Validation

- `pnpm typecheck`
- `pnpm --filter @eportfolio/feature test -- integration.repo.test.ts`
- `pnpm smoke`
- `pnpm validate`
