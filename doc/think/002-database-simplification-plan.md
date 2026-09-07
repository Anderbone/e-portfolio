status: in-progress
created_at: 2026-07-01T15:08:46+01:00
updated_at: 2026-07-01T15:52:00+01:00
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

- [x] Add `doc/think/database-table-inventory.md` with table owner, current repo references, seed coverage, and keep/merge/delete decision.
- [x] Use `rg` to find every table reference before changing schema.
- [x] Pick the first merge batch with the lowest blast radius: `audit_read_events` into `audit_events`.
- [x] Update `package/db/src/schema.ts`, migration SQL, and affected feature repos for the first merge batch.
- [ ] Continue merge candidates from the inventory.
- [x] Backfill seed data after the table shape changes: not needed for this merge; `audit_read_events` had no seed rows.
- [x] Run DB smoke and full validation.

## Progress

- Reduced Drizzle table declarations from 173 to 172.
- Merged AI governance read audit persistence into `audit_events`.
- Added migration `0019_clammy_lady_bullseye.sql`, including a data-copy step before dropping `audit_read_events`.

## Guardrails

- No destructive DB action without backup when `DATABASE_URL` points at a real database.
- Keep feature `repo` modules as the only feature layer importing `package/db`.
- Each removed table must have either a replacement table/column or a documented deferral.

## Verification

- `pnpm exec vitest run package/db/src/schema.test.ts package/db/src/seed.test.ts package/feature/src/ai-assist/tests` - passed
- `pnpm validate` - passed 2026-07-01 15:45 BST
