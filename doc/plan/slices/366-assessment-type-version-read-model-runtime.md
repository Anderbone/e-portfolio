# 366 - Assessment Type Version Read Model Runtime

## Goal

Expose blueprint assessment type and assessment type version metadata through assessment feature types, repository reads, seed data, and the platform API.

## Scope

- Add `AssessmentType` and `AssessmentTypeVersion` assessment feature types.
- Extend the assessment repository with DB-backed `assessment_types` and `assessment_type_versions` list methods.
- Provide deterministic demo CBD assessment type/version fallbacks for no-DB runtime validation.
- Add `/api/v1/assessment-types` to return tenant assessment types and their versions.
- Seed the demo CBD assessment type and version with case-log and mapping rules.
- Extend repository tests and API smoke coverage for assessment catalogue metadata.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
