# 390 - ARCP Signoff Release Detail Fields Runtime

## Goal

Carry blueprint ARCP signoff and release-event detail fields through ARCP types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add first-class `ArcpSignoff` and `ArcpReleaseEvent` types.
- Populate default signoff and release-event records when ARCP outcomes are signed, released, or acknowledged through the legacy shortcut.
- Persist and hydrate signoff/release metadata through runtime and DB-backed ARCP repository adapters.
- Expose latest signoff/release detail fields in the ARCP outcome-form read model.
- Extend service, repository, and API smoke coverage for signoff/release detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
