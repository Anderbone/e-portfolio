# 391 - ARCP Acknowledgement Detail Fields Runtime

## Goal

Carry blueprint ARCP acknowledgement detail fields through ARCP types, service helpers, repository persistence, API responses, and smoke coverage.

## Scope

- Add acknowledgement id, acknowledged timestamp, acknowledgement text, appeal intent, and signature hash to `ArcpAcknowledgement`.
- Populate default acknowledgement detail fields when trainees acknowledge released ARCP outcomes.
- Persist acknowledgement details through DB-backed ARCP repository adapters and runtime fallback state.
- Extend service, repository, and API smoke coverage for acknowledgement detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
