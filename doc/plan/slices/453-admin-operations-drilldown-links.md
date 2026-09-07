status: done
created_at: 2026-07-01T18:17:00+01:00
updated_at: 2026-07-01T18:18:00+01:00
done_at: 2026-07-01T18:18:00+01:00
independent: yes
dependencies: none

# 453 Admin Operations Drilldown Links

## Goal

Make Admin operations useful as the Admin workspace hub for existing admin pages without expanding the primary sidebar.

## Scope

- Add existing compliance, migration, retention, archive, exam, mandatory evidence, AI, notification, and setup routes to the Admin workspace link model.
- Render the Admin operations footer from the full Admin workspace link list.
- Add browser smoke assertions for the expanded drilldown links.
- Update review/state/knowledge notes.

## Non-Goals

- Do not add new admin routes.
- Do not add another primary sidebar item.

## Verification

- `node scripts/web-smoke.mjs`
- `pnpm validate`
