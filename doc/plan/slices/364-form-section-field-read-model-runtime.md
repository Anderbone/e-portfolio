# 364 - Form Section Field Read Model Runtime

## Goal

Expose blueprint form section and form field metadata through assessment feature types, repository reads, seed data, and the platform API.

## Scope

- Add `FormSection` and `FormField` assessment feature types.
- Extend the assessment repository with DB-backed `form_sections` and `form_fields` list methods.
- Provide deterministic demo WPBA section/field fallbacks for no-DB runtime validation.
- Extend `/api/v1/form-templates` to return sections and fields for returned template versions.
- Seed the demo WPBA section and rating field for DB-backed runtime data.
- Extend repository tests and API smoke coverage for form-builder metadata.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
