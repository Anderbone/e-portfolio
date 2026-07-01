# 353 - Activity Curriculum Mapping Runtime

## Goal

Expose blueprint activity curriculum mapping rows through the evidence runtime instead of relying only on `Activity.curriculumNodeIds` metadata.

## Scope

- Add the `ActivityCurriculumMapping` feature type and service creation helper.
- Persist and hydrate mapping rows through runtime and DB-backed evidence repository paths.
- Add evidence API routes to list and create/update activity curriculum mappings.
- Keep existing activity `curriculumNodeIds` synchronized for coverage and timeline filters.
- Render mapping-row count/latest mapping status in the trainee portfolio timeline.
- Add a timeline action that records a verified mapping.
- Extend OpenAPI metadata, service/repo tests, API smoke, and browser smoke for mapping rows.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
