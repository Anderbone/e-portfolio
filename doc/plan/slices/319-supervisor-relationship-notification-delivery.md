# 319 Supervisor Relationship Notification Delivery

## Goal

Connect supervisor nomination lifecycle events to the existing notification, workflow event, and task runtime.

## Scope

- Create supervisor nomination notification rows for the nominated supervisor and trainee.
- Convert supervisor nomination notifications into workflow events.
- Create an open supervisor acceptance task from the nomination workflow event.
- Complete the nomination task when the supervisor accepts the relationship.
- Refresh web notification/task state after supervision actions.
- Cover the flow through service tests, API smoke, and browser smoke.

## Non-goals

- Email/SMS supervisor invitation delivery beyond existing notification row fan-out conventions.
- Custom nomination acceptance forms or external invitation links.
- Notification generation for extension, role-change, or relationship end events.

## Validation

- `pnpm typecheck`
- `pnpm test package/feature/src/platform/tests/platform.service.test.ts`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm build`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
