# 420 - Form Builder Catalogue Page

## Goal

Expose the existing form-builder and assessment-catalogue read models in the browser runtime.

## Scope

- Load `/api/v1/form-templates` and `/api/v1/assessment-types` during app startup.
- Add a browser route for form-builder metadata that renders template versions, sections, fields, options, calculation rules, and linked assessment type versions.
- Add sidebar navigation for the form-builder catalogue surface.
- Extend browser smoke coverage for the seeded Case Based Discussion template, Global rating field, score rule, and CBD assessment catalogue linkage.

## Validation

- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
