status: done
created_at: 2026-07-01T15:08:46+01:00
updated_at: 2026-07-01T16:14:32+01:00
done_at: 2026-07-01T16:14:32+01:00
independent: yes
dependencies: none

# Website Structure Plan

## Open Questions

- None.

## Goal

Make the website feel like a structured e-portfolio product, not a route inventory. The first screen should guide reviewers through real trainee, supervisor, admin, ARCP, reporting, and integration workflows without a 97-link sidebar.

## Evidence

- `app/web/src/main.tsx` is about 17,037 lines.
- The sidebar hard-codes 97 `/app` links in `app/web/src/main.tsx`.
- `app/web/src/app/layout.ts` contains only a tiny shell nav and is not the real product IA.
- `doc/plan/STATE.md` says slice `422-demo-navigation-polish` grouped the sidebar, but review feedback says the result is still too long and toy-like.

## Scope

- Replace the long sidebar with a short primary nav:
  - Demo guide
  - Trainee portfolio
  - Supervisor workspace
  - ARCP workspace
  - Admin workspace
  - Reporting
  - Integrations
- Move low-level routes into page-level sections and hub pages.
- Keep all existing routes working; hide most from primary navigation.
- Split navigation data into a small named module instead of inline JSX.
- Make `/app/demo-guide` the coherent review path with role/workflow cards.

## Non-Goals

- Do not redesign every page.
- Do not add a router framework.
- Do not remove working routes until a page-level replacement exists.

## Implementation Tasks

- Create a navigation model in `app/web/src/navigation.ts` or `app/web/src/navigation.e-portfolio.ts`.
- Render the sidebar from that model and cap primary links to the top-level hubs.
- Add hub sections inside existing pages or lightweight hub routes for reporting/admin/workflows, reusing current route content.
- Move the sidebar JSX out of `App` in `app/web/src/main.tsx`.
- Add or update browser smoke coverage to assert the short primary nav and the demo guide review path.
- Update `doc/plan/STATE.md` and `doc/plan/REVIEW_FEEDBACK.md` after the slice.

## Guardrails

- Keep app shell responsibilities thin: route registration and layout only.
- No route deletion in the first pass.
- Do not add visual decoration to compensate for weak IA; fix the IA.

## Verification

- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
