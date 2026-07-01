# 388 - ARCP Evidence Package Detail Fields Runtime

## Goal

Carry blueprint ARCP evidence-package detail fields through ARCP types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add evidence-package id, generator, included folder ids, included review ids, and included requirement snapshot id to `ArcpEvidencePackage`.
- Populate deterministic runtime defaults when evidence packages are frozen by the service and legacy outcome paths.
- Persist and hydrate package detail fields through DB-backed ARCP repository adapters.
- Extend service, repository, and API smoke coverage for evidence-package detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
