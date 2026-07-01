# 350 - Activity Template Runtime

## Goal

Expose blueprint `activity_templates`, `activity_template_versions`, and `activity_template_visibility_rules` as runtime administration surfaces.

## Scope

- Add evidence feature types and service helpers for activity templates, published versions, and role visibility rules.
- Add runtime fallback and DB-backed evidence repo list/save adapters for the three activity-template tables.
- Seed a published Case Log template with schema fields and trainee/supervisor/reviewer visibility rules.
- Add activity-template API routes to list template state and idempotently publish a structured reflection template.
- Add an Activity templates admin web route/page with summary metrics, template/version/rule lists, and disabled published-action state.
- Extend OpenAPI metadata, evidence service/repo tests, API smoke, and browser smoke.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
