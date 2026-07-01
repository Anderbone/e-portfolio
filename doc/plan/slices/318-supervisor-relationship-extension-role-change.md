# 318 Supervisor Relationship Extension And Role Change

## Goal

Complete the runtime supervisor relationship lifecycle actions called out by the blueprint event types: `extended` and `role_changed`.

## Scope

- Add supervision service helpers to extend a relationship and change a supervisor role.
- Add API routes for active relationship extension and role change.
- Record `extended` and `role_changed` supervisor relationship events.
- Add supervision page controls for extension and role change.
- Cover the lifecycle through service tests, API smoke, and browser smoke.

## Non-goals

- Custom date/role form inputs beyond deterministic runtime controls.
- Relationship notification delivery.
- Historical access policy for ended supervisors.

## Validation

- `pnpm typecheck`
- `pnpm --filter @eportfolio/feature test -- supervision`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm build`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
