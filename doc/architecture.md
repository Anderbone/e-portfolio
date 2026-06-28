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
