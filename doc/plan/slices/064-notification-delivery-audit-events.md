# 064 Notification Delivery Audit Events

## Goal

Record an auditable event trail when notification rows are delivered.

## Scope

- Create workflow events for delivered notification rows.
- Save delivery events from the existing delivery API route.
- Cover delivery event creation in service and API smoke tests.

## Out of Scope

- New notification history tables.
- External provider receipts.
- Retry/failure event modelling.

## Validation

- `pnpm validate`
