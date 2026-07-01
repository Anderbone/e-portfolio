# 386 - ARCP Panel Member Runtime

## Goal

Carry blueprint ARCP panel and panel-member tables through ARCP types, service helpers, repository persistence, runtime state, API responses, and smoke coverage.

## Scope

- Add `ArcpPanel` and `ArcpPanelMember` feature types.
- Add service helpers to create panels and add panel members with role, attendance, signing, and assignment metadata.
- Persist and hydrate panels and members through runtime and DB-backed ARCP repository adapters.
- Expose panel list/create and panel-member list/create API routes.
- Extend service, repository, and API smoke coverage for ARCP panel/member fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
