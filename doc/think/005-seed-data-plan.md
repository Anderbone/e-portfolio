status: done
created_at: 2026-07-01T15:08:46+01:00
updated_at: 2026-07-01T15:55:58+01:00
done_at: 2026-07-01T15:55:58+01:00
independent: no
dependencies: 002-database-simplification-plan.md

# Seed Data Plan

## Open Questions

- None.

## Goal

Make the demo database feel inhabited. Each visible feature should have enough linked seed data that reviewers can click around without seeing zeros or empty tables everywhere.

## Evidence

- `package/db/src/seed-data.ts` seeds the core tenant, organisation, users, programme, portfolio, forms, AI/MCP/integration setup, and one submitted case-log activity.
- The seed SQL touches only a small subset of the 173 declared tables.
- Many visible pages depend on generated runtime state from button clicks instead of starting with realistic examples.

## Scope

- Seed a small complete review story, not random filler:
  - one trainee portfolio
  - one current placement and one past placement
  - several submitted activities with mappings, tags, comments, and attachments metadata
  - one PDP goal with action and supervisor review
  - one WPBA request/submission with answer, signature, event, reminder, and case link
  - one supervision meeting/report/action
  - one MSF cycle with nominations, responses, report, and release event
  - one patient feedback cycle/invitation/report state
  - one ARCP event with package, outcome, signoff, acknowledgement, appeal/action item as useful
  - compliance examples for certificate, exam, mandatory evidence, and training time
  - import/export, AI suggestion, integration, MCP, notification, task, workflow, and reporting snapshot examples
- Keep seeds idempotent.
- Keep example data clinically de-identified.

## Non-Goals

- Do not seed production-scale volume.
- Do not create a separate seed framework.
- Do not add fake data for hidden or deferred features.

## Implementation Tasks

- After DB simplification decisions, extend `seedFixture` with grouped IDs and example records per visible feature.
- Split seed SQL builders by feature if `seed-data.ts` grows much beyond a readable size.
- Update seed tests to assert every visible feature has at least one row.
- Add a simple seed coverage report in tests or a script if empty pages keep recurring.
- Update demo guide copy/routes to assume seeded state exists before button clicks.

## Guardrails

- Prefer one or two meaningful records per feature.
- No patient-identifiable text.
- Keep the seed deterministic so browser smoke tests remain stable.
- Do not paper over missing product flow with seed data; empty states still need to work.

## Verification

- `pnpm --filter @eportfolio/db test`
- `pnpm validate`
