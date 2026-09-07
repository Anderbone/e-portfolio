# Architecture

## Shape

This repo is a pnpm workspace:

- `app/web`: TanStack Start web shell and route registration.
- `app/api`: Hono API shell and HTTP adapters.
- `app/worker`: pg-boss worker shell and job adapters.
- `package/db`: Drizzle schema, client, migrations, seed, and DB helpers.
- `package/feature`: feature modules and shared application services.
- `package/ui`: reusable UI primitives only.

## Dependency Direction

```txt
app/* -> package/feature
app/web -> package/ui
package/feature/*/repo -> package/db
package/feature/*/service -> package/feature/*/repo
package/feature/*/ui -> package/feature/*/service
package/feature/* -> package/feature/shared/*
```

App shells register adapters. Feature services own behavior. Feature repos own DB access. DB owns persistence primitives.

## Knowledge

Use `knowledge/README.md` as the maintained map for domain, feature, codebase, workflow, and demo-review context. New or changed user-facing behavior should update the relevant feature page under `knowledge/e-portfolio/features/`.

## Feature Slice Contract

Each feature uses the same folders where useful:

- `types`: domain names, command/query payloads, DTOs, and event names.
- `repo`: feature-specific database access using Drizzle.
- `service`: business logic.
- `ui`: feature-specific UI components.
- `tests`: tests that prove behavior for the slice.

HTTP routes live under `app/api`. Web route registration lives under `app/web`. Worker job adapters live under `app/worker`. Put background job logic in the relevant feature service.

## Validation

Use:

```bash
pnpm validate
```

It runs TypeScript, Vitest, build, and dependency-cruiser boundary checks.

## Object Storage

Attachment metadata lives in `files` and `activity_attachments`. Runtime validation can keep bytes in memory, but DB-backed deployments can configure provider-native object clients through `package/feature/src/shared/storage`:

- `EPORTFOLIO_OBJECT_STORAGE_PROVIDER=s3` with `EPORTFOLIO_S3_ENDPOINT`, `EPORTFOLIO_S3_REGION`, `EPORTFOLIO_S3_ACCESS_KEY_ID`, `EPORTFOLIO_S3_SECRET_ACCESS_KEY`, and optional `EPORTFOLIO_OBJECT_STORAGE_BUCKET`.
- `EPORTFOLIO_OBJECT_STORAGE_PROVIDER=gcs` with `EPORTFOLIO_GCS_ACCESS_TOKEN`, optional `EPORTFOLIO_GCS_ENDPOINT`, and optional `EPORTFOLIO_OBJECT_STORAGE_BUCKET`.
- `EPORTFOLIO_OBJECT_STORAGE_PROVIDER=azure_blob` with `EPORTFOLIO_AZURE_BLOB_ENDPOINT`, `EPORTFOLIO_AZURE_BLOB_SAS_TOKEN`, and optional `EPORTFOLIO_OBJECT_STORAGE_BUCKET`.

Evidence repository content reads/writes use the configured object client for non-`runtime` providers and preserve the in-memory fallback for local no-DB validation.
