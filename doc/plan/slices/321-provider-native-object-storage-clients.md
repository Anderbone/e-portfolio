# 321 Provider Native Object Storage Clients

## Goal

Replace the object-storage placeholder with provider-native attachment content clients while preserving runtime fallback behavior for local validation.

## Scope

- Add a shared `ObjectStorageClient` interface for attachment content put/get operations.
- Implement S3-compatible, Google Cloud Storage, and Azure Blob HTTP clients with provider-native request shapes.
- Add environment-based object storage configuration.
- Wire DB-backed evidence repository file content reads/writes to configured object storage for non-`runtime` providers.
- Keep in-memory runtime content fallback for local/no-DB validation.
- Document object storage environment configuration.
- Cover native client request construction and repository delegation with focused tests.

## Non-goals

- Multipart/chunked large-object upload sessions.
- Provider-managed quarantine buckets.
- Customer-managed encryption key lifecycle.

## Validation

- `pnpm typecheck`
- `pnpm test package/feature/src/shared/storage/storage.test.ts package/feature/src/evidence/tests/evidence.repo.test.ts package/feature/src/evidence/tests/evidence.service.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
