status: done
created_at: 2026-07-01T18:00:00+01:00
updated_at: 2026-07-01T18:01:00+01:00
done_at: 2026-07-01T18:01:00+01:00
independent: yes
dependencies: none

# 449 Operations Dashboards Reporting Hub

## Goal

Keep operational dashboard and snapshot routes under the Reporting primary hub so the app shell stays coherent when reviewers open secondary reporting pages.

## Scope

- Classify dashboard snapshots, organisation snapshots, notification operations, workflow operations, and AI oversight as Reporting routes.
- Add browser smoke assertions for representative operational dashboard routes.
- Update review/state/knowledge notes.

## Non-Goals

- Do not add sidebar links for every reporting route.
- Do not add a new UI library or route framework.

## Verification

- `node scripts/web-smoke.mjs`
- `pnpm validate`
