# 356 - Form Curriculum Mapping Runtime

## Goal

Expose blueprint `form_curriculum_mappings` for submitted forms so WPBA and other form submissions can be mapped to curriculum nodes as first-class rows, not only through generated activity metadata.

## Scope

- Add the `form_curriculum_mappings` database table and migration.
- Add the `FormCurriculumMapping` feature type and service creation helper.
- Persist and hydrate form mappings through runtime and DB-backed assessment repository paths.
- Add portfolio-scoped form submission mapping list/create API routes.
- Render form mapping count/latest mapping and an add action on the trainee assessments page.
- Extend OpenAPI metadata, service/repo tests, API smoke, and browser smoke for form mapping rows.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
