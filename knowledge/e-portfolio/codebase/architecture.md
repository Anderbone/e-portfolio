---
title: Codebase Architecture
description: Agent-facing architecture notes for the e-portfolio MVP.
created_at: 2026-06-29T00:00:00.000+01:00
updated_at: 2026-07-01T00:00:00.000+01:00
group: Codebase
order: 100
knowledge_type: e_portfolio_codebase
audience: maintainer
stability: draft
source_of_truth: doc/architecture.md
last_verified_at: "2026-07-01"
rag_include: true
rag_namespace: e_portfolio
---

# Codebase Architecture

- `app/*` folders are shells and adapters.
- `package/feature` owns feature behavior.
- Feature `repo` folders own Drizzle-facing DB access.
- Shared services live in `package/feature/src/shared`.
- Reusable UI primitives live in `package/ui`.
- The web shell uses a local shadcn-like CSS system in `app/web/src/style.css` with installed `lucide-react` icons; do not add MUI/shadcn packages unless a slice proves the local system is insufficient.
- Global typography rhythm lives in `app/web/src/style.css`; controls should inherit the body line-height instead of page-specific text sizing.
- Disabled and read-only form controls use shared muted styling in `app/web/src/style.css`; do not add page-specific disabled field treatments first.
- Form controls and buttons set `min-width: 0` globally so responsive grids can shrink without overflow.
- The app sidebar is sticky and independently scrollable on desktop; keep mobile navigation horizontal through the existing media-query override.
- The app shell exposes a focus-only skip link to `#workspace`; preserve the focusable `id="workspace"` target and its shared focus landing style when changing shell markup.
- Inline action/API statuses are styled globally from existing `data-testid` status paragraphs; prefer that shared pattern before adding page-specific status chrome.
- Panel-level empty states are styled globally from existing `h2/h3 + p.muted` markup; prefer that shared CSS treatment before adding one-off empty-state components.
- Operational list rows use the global `ol > li` styling in `app/web/src/style.css`; row text wraps long IDs/emails, so keep row markup simple before introducing table/grid components.
- Panel drilldown and review links use the global `.panel a` affordance in `app/web/src/style.css`; keep simple anchor markup before introducing page-specific link components.
- Reused dashboard sections can render their own `.grid`; direct nested grids are flattened globally with `.grid > .grid` so dashboard panels align with sibling panels without extra wrappers.
- `app/web/src/route-registration.ts` is the web route manifest; update it when app links or rendered paths change. `scripts/web-routes-smoke.mjs` normalizes the demo portfolio path and fails validation on missing app routes. `scripts/web-navigation-smoke.mjs` fails validation when registered app routes are not discoverable from a navigation hub or documented alias/detail route.
- Primary sidebar active state is computed in `PrimarySidebar` from the current path and the seven product hubs; keep that hub model rather than hardcoding an index.
- Supervisor workload belongs to the Supervisor workspace hub, not Reporting, even though it exposes workload metrics.
- Registered `/app/supervisor/*` secondary routes belong to the Supervisor workspace hub.
- `/app/admin/integrations` is a registered admin-prefixed route, but it belongs to the Integrations hub.
- Governance and auditor dashboards belong to the Reporting hub, even when their paths use role or organisation names.
- Operational dashboard and snapshot routes belong to the Reporting hub when they aggregate cross-workflow state.
- The app shell header and status are derived from the same primary hub model; only trainee portfolio pages keep the portfolio title and coverage label.
- Reused operational dashboards should render metrics through the shared `GovernanceDashboard` metric-list treatment; `dashboard-list` summaries reuse the same tile CSS.
- Generic navigation hub pages should use the shared `hub-link-grid` treatment for drilldown links instead of bare ordered-list bullets.
- Repeated action panels should keep `panel form` markup and use the shared form spacing/button-width treatment instead of page-specific action wrappers.
- Global button styling wraps long labels and centers them; prefer the shared button rule before page-specific action button classes.
- `/app/trainee/dashboard` is the dashboard entry point for the Trainee portfolio hub.
- Lower-level trainee portfolio routes stay out of primary navigation and are discoverable from the portfolio drilldowns rendered from the trainee hub model.
- Trainee-facing tasks, notifications, notification preferences, and reminders belong to the Trainee portfolio hub; admin notification operations stay under Admin or Reporting.
- Existing portfolio setup pages stay out of the primary sidebar; admin setup routes are discoverable through Admin operations drilldown links.
- Admin operations is the Admin workspace hub surface; keep lower-level admin routes discoverable there instead of adding primary sidebar items.
- Trainee-specific setup routes are discoverable from the trainee portfolio workspace beside evidence and timeline work.
- ARCP lower-level detail and administration routes stay out of primary navigation and are discoverable from ARCP overview drilldowns rendered from the ARCP hub model.
- Supervisor lower-level workflow routes stay out of primary navigation and are discoverable from the Supervisor dashboard drilldowns, which are rendered from the supervisor hub model.
- Run `pnpm validate` before handoff.

See `doc/architecture.md` for the full architecture note.
