# 001 Identity, Organisations, Permissions, Audit

Source: `doc/plan/full-platform-blueprint.md` Phase 1.

Scope:

- Add real Drizzle schema for Phase 1 identity, organisation, programme, scoped permission, support access, notification, and audit tables.
- Add DB config/client exports needed by later slices.
- Add a pure permission helper that proves access is resource-scoped and expiry-aware.
- Add focused tests for schema surface and permission rules.

Validation:

```bash
pnpm validate
```

Done when:

- Phase 1 table names from the blueprint are represented in `package/db`.
- A user with only an account gets no portfolio/resource access.
- Expired grants do not grant access.
- `pnpm validate` passes.
