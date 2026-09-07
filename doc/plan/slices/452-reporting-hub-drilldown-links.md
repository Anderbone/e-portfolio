status: done
created_at: 2026-07-01T18:13:00+01:00
updated_at: 2026-07-01T18:14:00+01:00
done_at: 2026-07-01T18:14:00+01:00
independent: yes
dependencies: none

# 452 Reporting Hub Drilldown Links

## Goal

Make the Reporting hub useful as a route index for existing reporting and dashboard pages without adding more primary sidebar items.

## Scope

- Add existing programme, assessment, curriculum, compliance, quality, snapshot, and audit report routes to the Reporting hub drilldown list.
- Add browser smoke coverage that the hub exposes the new drilldown links.
- Update review/state/knowledge notes.

## Non-Goals

- Do not add new reporting pages.
- Do not expand the primary sidebar.

## Verification

- `node scripts/web-smoke.mjs`
- `pnpm validate`
