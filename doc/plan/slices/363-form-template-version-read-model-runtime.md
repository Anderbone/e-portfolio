# 363 - Form Template Version Read Model Runtime

## Goal

Expose blueprint form template and form template version metadata through assessment feature types, repository reads, and the platform API.

## Scope

- Add `FormTemplate` and `FormTemplateVersion` assessment feature types.
- Extend the assessment repository with DB-backed `form_templates` and `form_template_versions` list methods.
- Provide a deterministic demo WPBA form template/version fallback for no-DB runtime validation.
- Add `/api/v1/form-templates` to return tenant templates and their versions.
- Extend assessment repository tests and API smoke coverage for template/version metadata.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
