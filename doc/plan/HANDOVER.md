status: current
created_at: 2026-07-01T14:35:57+01:00
updated_at: 2026-07-01T14:52:25+01:00
done_at: none
independent: yes
dependencies: none

# E-Portfolio Handover

## Open Questions

- Question: Should the next push prioritize demo polish, codebase cleanup, or continue schema/runtime parity?
  Recommended answer: Pause runtime parity and execute the cleanup plans in `doc/think/001-website-structure-plan.md` through `doc/think/005-seed-data-plan.md`.
  Why it matters: The platform is broad enough for review, but the website structure, table count, file structure, knowledge base, and seed data now block credibility more than another low-level runtime slice.

## Current Status

- Build state: `in-progress`, between slices.
- Last completed slice: `423-review-feedback-triage`.
- Last validation: `pnpm validate` passed on 2026-07-01 14:52 BST.
- Slice files completed/recorded: 424.
- Working product estimate: about 87% of a reviewable demo platform is implemented.
- Production-completeness estimate: about 70% because auth hardening, real external integrations, production storage, richer UX polish, and some lower-level admin surfaces remain.

## Workable Website

Run two terminals from `/home/jiyu/github/demo-projects/e-portfolio`:

```bash
pnpm dev:api
```

```bash
pnpm dev:web
```

Open the Vite URL, normally:

```text
http://127.0.0.1:5173/app/demo-guide
```

Current review stop: this session is running the web server on `http://127.0.0.1:5174/app/demo-guide` because port `5173` was already occupied.

Review feedback intake: `doc/plan/REVIEW_FEEDBACK.md`.

Useful review routes:

- `/app/demo-guide` for the recommended review path.
- `/app/portfolios/demo` for portfolio timeline and evidence creation.
- `/app/portfolios/demo/assessments` for WPBA request/submission flow.
- `/app/portfolios/demo/patient-feedback` for patient feedback invitation flow.
- `/app/arcp/outcome-form` and `/app/portfolios/demo/arcp/outcome` for ARCP sign/release/acknowledge.
- `/app/admin/exports` for export lifecycle actions.
- `/app/admin/imports` for staged import lifecycle actions.
- `/app/admin/form-builder` for template, field, option, rule, and assessment catalogue read models.

## What Is Finished

- Core architecture: monorepo, app shells, feature packages, DB package, validation harness, dependency rules.
- Database/schema: tenant, organisation, programme, curriculum, portfolio, activities, PDP, assessments, supervision, MSF/patient feedback, ARCP, compliance, imports/exports, AI, MCP, integrations, notifications, workflow, and reporting tables.
- Runtime API: Hono API routes for the main workflows, with runtime fallback and DB-backed paths where implemented.
- Browser app: Vite/React shell with many working role and admin pages, a demo guide route, and grouped sidebar navigation.
- Cross-role workflows: trainee evidence, WPBA, supervisor review/report, MSF, patient feedback, ARCP, AI suggestion review, import/export, hospital transfer, MCP approval.
- Operational surfaces: notifications, preferences, delivery/retry/history, tasks, reminders, workflow rules/events, dashboard/reporting snapshots, archive jobs.
- Admin/reporting surfaces: organisation and identity governance, imports, migration, retention, exports, AI governance/usage/prompts, MCP management, integration audit, form builder catalogue.
- Validation: `pnpm validate` covers typecheck, unit tests, build, dependency-cruiser, DB smoke, plan smoke, API smoke, browser smoke, worker smoke, and dev proxy smoke.

## Main Todo

- Short finish pass for reviewability:
  - Improve the demo guide and sidebar grouping as review feedback comes in.
  - Add clearer success/error toasts or status regions for high-value actions.
  - Make generated demo state easier to reset between reviews.
- Remaining platform parity:
  - Detailed assessment request metadata, request events, reminders, case-log links, form answer details, revisions, and signatures need stronger browser surfaces.
  - Supervision meetings, attendees, actions, and supervisor report detail fields need runtime/browser parity.
  - MSF cycle, nomination, response, report, and release event detail pages need parity.
  - ARCP event, panel/member, access permission, evidence package, and outcome detail surfaces need parity.
  - Real external services remain mocked or runtime-backed: auth/session policy, object storage, email/SMS delivery, EHR/LMS/HR integrations, and AI providers.
- Product hardening:
  - Replace many demo-only IDs and one-click shortcuts with real selection/filtering flows.
  - Add user-facing empty/error/loading states consistently.
  - Review accessibility and mobile layout after final route grouping.
  - Decide which pages are demo-only versus production commitments.

## How To Resume

Check status first:

```bash
pnpm plan:status
```

Then read:

```text
doc/plan/STATE.md
doc/plan/LONG_RUNNING.md
doc/plan/HANDOVER.md
doc/plan/REVIEW_FEEDBACK.md
```

Resume prompt:

```text
/goal Finish the e-portfolio demo platform into a reviewable website. Work one doc/plan slice at a time, read doc/plan/STATE.md, doc/plan/HANDOVER.md, and doc/plan/REVIEW_FEEDBACK.md first, keep app shells thin, update doc/plan/STATE.md after each slice, run pnpm validate before handoff, and prioritize concrete review feedback plus only the missing runtime surfaces needed for a coherent product review.
```

Recommended next work:

```text
doc/think/001-website-structure-plan.md
```

Goal for that work: shorten the primary navigation and turn the website into role/workflow hubs before continuing the long runtime parity stream.

## Guardrails

- Keep `app/api`, `app/web`, and `app/worker` as thin adapters.
- Put feature behavior in `package/feature/src/*`.
- Put feature DB access in feature `repo` folders or `package/db`.
- Do not add new frameworks or services unless the active slice proves the gap.
- Run `pnpm validate` before handing work back.
