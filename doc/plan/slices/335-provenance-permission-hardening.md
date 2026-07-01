# 335 - Provenance Permission Hardening

## Goal

Require explicit portfolio provenance-read permission before exposing provenance records.

## Scope

- Add an integration service helper for provenance read authorization.
- Grant demo provenance access to the portfolio owner, educational supervisor, and ARCP reviewer through scoped role bindings.
- Deny hospital/integration service account reads to portfolio and activity provenance endpoints.
- Keep provenance payloads safe by continuing to expose hashed source references and raw-identifier storage status only.
- Extend service and API smoke coverage for allowed and denied provenance reads.

## Validation

- `pnpm typecheck`
- `pnpm exec vitest run package/feature/src/integration/tests/integration.service.test.ts`
- `pnpm exec vitest run app/api/src/index.test.ts package/feature/src/integration/tests/integration.service.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
