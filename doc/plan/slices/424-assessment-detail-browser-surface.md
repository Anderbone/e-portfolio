# 424 - Assessment Detail Browser Surface

## Goal

Expose the detailed WPBA/assessment lifecycle in the browser so reviewers can inspect request metadata, request events, reminders, case-log links, form submission revisions, and signatures without relying only on API smoke coverage.

## Scope

- Add an assessment details route under the demo portfolio assessment area.
- Load existing detailed assessment APIs for request events, reminders, case links, form submission revisions, and form signatures.
- Render request, event, reminder, case-link, revision, and signature read models with stable test IDs.
- Add lightweight browser actions for manual reminder creation and send where existing API routes already support them.
- Add browser smoke coverage for the new page after the existing assessment request/submission flow.
- Update state, handover, and review-feedback docs after validation.

## Non-Goals

- Do not add new database tables or framework dependencies.
- Do not change the existing external assessor token submission contract.
- Do not replace the broader assessment page; this is a drilldown/review surface.

## Implementation Tasks

- Inspect current assessment route payloads, feature types, and web state shape.
- Extend `app/web/src/main.tsx` with assessment detail state, fetch helpers, nav/route registration, and page component.
- Reuse existing `/api/v1/assessment-requests/:id/*` and `/api/v1/portfolios/:id/form-submissions/:id/*` routes.
- Extend `scripts/web-smoke.mjs` to navigate to the new route and assert the lifecycle trail.
- Run focused checks, then `pnpm validate`.
- Mark slice 424 complete in `doc/plan/STATE.md`, `doc/plan/HANDOVER.md`, and `doc/plan/REVIEW_FEEDBACK.md`.

## Guardrails

- Keep app shells thin; this slice should not move feature logic into the web app.
- Prefer existing feature types and API payloads over inventing new contracts.
- Keep browser state tolerant of empty assessment data so repeated review sessions do not break the page.

## Validation

- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
