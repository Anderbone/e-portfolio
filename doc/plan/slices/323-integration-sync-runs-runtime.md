# 323 - Integration Sync Runs Runtime

## Goal

Add runtime, API, and browser coverage for the blueprint `integration_sync_runs` table so hospital integration sync history is not schema-only.

## Scope

- Add an `IntegrationSyncRun` domain type and service helpers for running, completing, and failing sync runs.
- Add integration repository list/save support backed by `integration_sync_runs`, with the existing runtime fallback pattern.
- Add a hospital sync API action and include sync runs in the hospital integration state response.
- Add a hospital transfer page action and sync-run list.
- Cover the path with service/repo/API tests plus API and browser smoke assertions.

## Validation

- `pnpm typecheck`
- `pnpm build`
- `pnpm test package/feature/src/integration/tests/integration.service.test.ts package/feature/src/integration/tests/integration.repo.test.ts app/api/src/index.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`

## Notes

- The demo hospital sync currently completes immediately and records processed/failed counts. A future production adapter should execute vendor-specific jobs asynchronously through the worker queue.
- Sync runs are shown from the hospital transfer page and hospital integration dashboard; broader integration admin pages are still a future slice.
