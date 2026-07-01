status: planned
created_at: 2026-07-01T15:08:46+01:00
updated_at: 2026-07-01T15:08:46+01:00
done_at: none
independent: no
dependencies: decide whether the local demo database and migrations can be reset

# Database Simplification Plan

## Open Questions

- Question: Can the local `e_portfolio` database and generated migrations be treated as disposable demo data?
  Recommended answer: Yes, after a `pg_dump` backup. This repo is still a demo build and has no production data contract.
  Why it matters: Real table merges are much simpler if we can regenerate a squashed migration instead of carrying compatibility migrations for every temporary table.

## Goal

Reduce the database to the smallest schema that still supports a credible e-portfolio demo and real product boundaries. The current schema has 173 Drizzle table declarations; that might be valid for the full domain later, but it is too much to carry before the product shape is stable.

## Evidence

- `package/db/src/schema.ts` declares 173 `pgTable` tables.
- The schema is still phase-organized, which reflects implementation order more than domain ownership.
- Seed data touches only a small subset of tables, so many tables are empty during review.
- Several tables are detail/event/history variants that may be mergeable until product needs prove otherwise.

## Scope

- Produce a table inventory grouped by domain owner and actual runtime usage:
  - identity and organisation
  - curriculum and forms
  - portfolio and activities
  - assessments
  - supervision
  - MSF and patient feedback
  - ARCP
  - compliance and imports/exports
  - AI, MCP, integrations, workflow, reporting
- Mark each table as keep, merge, defer, or delete.
- Prefer existing generic tables for low-volume demo details:
  - `workflow_events` for lifecycle events
  - `audit_events` for audit trails
  - `activities` plus typed metadata for low-value activity extensions
  - snapshot tables only where a persisted reporting snapshot is actually shown
- Keep separate tables where privacy, retention, high-volume querying, or relational integrity clearly needs them.
- Update Drizzle schema, migrations, seed, repos, and tests in one controlled pass.

## Non-Goals

- Do not flatten everything into JSON.
- Do not remove audit/security/privacy boundaries.
- Do not optimize for a hypothetical production reporting warehouse.

## Implementation Tasks

- Add `doc/think/database-table-inventory.md` with table owner, current repo references, seed coverage, and keep/merge/delete decision.
- Use `rg` to find every table reference before changing schema.
- Pick the first merge batch with the lowest blast radius, likely snapshot/reporting or lifecycle event tables.
- Update `package/db/src/schema.ts`, migration SQL, affected feature repos, and tests.
- Backfill seed data after the table shape changes.
- Run DB smoke and full validation.

## Guardrails

- No destructive DB action without backup when `DATABASE_URL` points at a real database.
- Keep feature `repo` modules as the only feature layer importing `package/db`.
- Each removed table must have either a replacement table/column or a documented deferral.

## Verification

- `pnpm --filter @eportfolio/db test`
- `pnpm validate`
