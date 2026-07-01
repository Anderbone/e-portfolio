# 336 - Trainee Imported Cases Review

## Goal

Give trainees a dedicated review surface for de-identified hospital cases imported into their portfolio.

## Scope

- Add an integration service transition for trainee review of imported case evidence.
- Persist trainee review metadata on the imported activity body.
- Add portfolio-scoped imported-case list and review API routes.
- Keep the runtime activity timeline synchronized after review.
- Add a trainee web page for imported case review with safe provenance hash, data-sharing state, and reviewed/pending state.
- Disable review actions for already reviewed or revoked imports.
- Extend service, API smoke, and browser smoke coverage.

## Validation

- `pnpm exec vitest run package/feature/src/integration/tests/integration.service.test.ts`
- `pnpm typecheck`
- `pnpm build`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
