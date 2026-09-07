status: done
created_at: 2026-07-01T18:10:00+01:00
updated_at: 2026-07-01T18:10:00+01:00
done_at: 2026-07-01T18:10:00+01:00
independent: yes
dependencies: none

# 451 Trainee Dashboard Hub Link

## Goal

Make the trainee dashboard feel like the top of the trainee portfolio workspace instead of an orphaned route.

## Scope

- Classify `/app/trainee/dashboard` under the Trainee portfolio primary hub.
- Link the dashboard from the trainee hub drilldown list.
- Add browser smoke coverage for the dashboard active state.
- Update review/state/knowledge notes.

## Non-Goals

- Do not add another primary sidebar item.
- Do not redesign the dashboard content.

## Verification

- `node scripts/web-smoke.mjs`
- `pnpm validate`
