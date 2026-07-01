# 354 - PDP Curriculum Mapping Runtime

## Goal

Expose blueprint PDP curriculum mapping rows through the evidence runtime instead of relying only on `PdpItem.curriculumNodeIds` metadata.

## Scope

- Add the `PdpCurriculumMapping` feature type and service creation helper.
- Persist and hydrate mapping rows through runtime and DB-backed evidence repository paths.
- Add PDP mapping list/create API routes and include mappings in the existing PDP read model.
- Keep existing PDP `curriculumNodeIds` synchronized for current reporting and review summaries.
- Render PDP mapping-row count/latest mapping in the PDP web panel.
- Add a PDP mapping action on the web page.
- Extend OpenAPI metadata, service/repo tests, API smoke, and browser smoke for PDP mapping rows.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
