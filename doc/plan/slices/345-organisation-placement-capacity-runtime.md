# 345 - Organisation Placement Capacity Runtime

## Goal

Make placement capacity visible and administrable from organisation governance using the blueprint `placements` and `placement_opportunities` model.

## Scope

- Tighten DB schema references from career entries and placements to blueprint departments and training sites.
- Extend organisation feature types, service summary logic, and repo reads/writes for placements and placement opportunities.
- Seed a demo general adult psychiatry placement capacity row and expected clinic opportunity.
- Add an idempotent API action that creates community liaison placement capacity and its first expected teaching opportunity.
- Extend the Organisation governance page with placement capacity metrics, placement rows, opportunity rows, and a create-capacity control.
- Extend OpenAPI metadata, service/repo tests, API smoke, and browser smoke.

## Validation

- `pnpm typecheck`
- `pnpm validate`
