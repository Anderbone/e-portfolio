status: done
created_at: 2026-07-01T18:22:00+01:00
updated_at: 2026-07-01T18:23:00+01:00
done_at: 2026-07-01T18:23:00+01:00
independent: yes
dependencies: none

# 454 Supervisor Dashboard Drilldown Completion

## Goal

Make the Supervisor dashboard expose all existing supervisor workspace routes from one drilldown list.

## Scope

- Add existing Supervisor MSF and Supervisor reports routes to the supervisor hub link model.
- Render Supervisor dashboard drilldowns from the supervisor hub model instead of a hardcoded duplicate list.
- Add browser smoke assertions for the added drilldown links.
- Update review/state/knowledge notes.

## Non-Goals

- Do not add new supervisor routes.
- Do not add another primary sidebar item.

## Verification

- `node scripts/web-smoke.mjs`
- `pnpm validate`
