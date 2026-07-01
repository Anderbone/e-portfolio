# 317 Supervisor Nomination Lifecycle Runtime

## Goal

Add runtime support for supervisor nomination lifecycle and relationship events, matching the blueprint `supervisor_relationships` and `supervisor_relationship_events` model.

## Scope

- Add `SupervisorRelationshipEvent` feature type.
- Add supervision service helpers for nomination, acceptance, ending, and event creation.
- Add runtime and optional SQL-backed repository support for relationship events.
- Extend the supervision API to list relationships/events.
- Add supervision API actions to nominate, accept, and end supervisor relationships.
- Add supervision page controls and lists for relationships/events.
- Cover the lifecycle through service, API, and browser smoke validation.

## Non-goals

- Notification delivery for supervisor nomination.
- Full relationship role-change/extension UI.
- Ended-supervisor authored-form access policy.

## Validation

- `pnpm typecheck`
- `pnpm --filter @eportfolio/feature test -- supervision`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm build`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
