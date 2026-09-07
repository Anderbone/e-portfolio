status: done
created_at: 2026-07-01T18:04:00+01:00
updated_at: 2026-07-01T18:05:00+01:00
done_at: 2026-07-01T18:05:00+01:00
independent: yes
dependencies: none

# 450 Trainee Workflow Hub Links

## Goal

Make trainee-facing platform workflow pages feel like part of the trainee portfolio workspace instead of orphaned app routes.

## Scope

- Classify `/app/tasks`, `/app/notifications`, `/app/notification-preferences`, and `/app/reminders` under the Trainee portfolio primary hub.
- Link those routes from the trainee hub drilldown list.
- Add browser smoke assertions for representative visits.
- Update review/state/knowledge notes.

## Non-Goals

- Do not move admin notification operations into the trainee hub.
- Do not add a new navigation framework.

## Verification

- `node scripts/web-smoke.mjs`
- `pnpm validate`
