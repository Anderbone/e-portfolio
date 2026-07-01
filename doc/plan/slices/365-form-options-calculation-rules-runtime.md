# 365 - Form Options Calculation Rules Runtime

## Goal

Expose blueprint form field option and form calculation rule metadata through assessment feature types, repository reads, seed data, and the platform API.

## Scope

- Add `FormFieldOption` and `FormCalculationRule` assessment feature types.
- Extend the assessment repository with DB-backed `form_field_options` and `form_calculation_rules` list methods.
- Provide deterministic demo WPBA rating options and score-rule fallbacks for no-DB runtime validation.
- Extend `/api/v1/form-templates` to return options and calculation rules for returned template versions.
- Seed the demo WPBA rating options and score rule for DB-backed runtime data.
- Extend repository tests and API smoke coverage for form-builder option/rule metadata.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
