# 384 - MSF Release Events Runtime

## Goal

Carry blueprint MSF release events through MSF types, service helpers, repository persistence, runtime state, API responses, and smoke coverage.

## Scope

- Add `MsfReleaseEvent` for generated, withheld, released, and retracted report events.
- Add a service helper to create release events with actor, timestamp, reason, and metadata.
- Persist and hydrate MSF release events through runtime and DB-backed repository adapters.
- Record generated and released events when MSF or patient-feedback reports are released.
- Expose release event history for an MSF report through the API.
- Extend service, repository, and API smoke coverage for release event fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
