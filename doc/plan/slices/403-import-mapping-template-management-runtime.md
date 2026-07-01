# 403 - Import Mapping Template Management Runtime

## Goal
Make blueprint `import_mapping_templates` manageable at runtime instead of only listing seeded/default templates.

## Scope
- Add feature service support to create/update import mapping templates with column mappings and validation rules.
- Validate template names, import types, column mappings, and required-field validation rules.
- Persist templates through runtime fallback state and DB-backed `import_mapping_templates` upserts.
- Add an API path to create/update a demo activities import mapping template.
- Prove template management through service, repo, and API smoke coverage.

## Validation
- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
