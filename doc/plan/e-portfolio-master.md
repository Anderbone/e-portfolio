---
status: planned
created_at: 2026-06-28T00:00:00.000+01:00
updated_at: 2026-06-28T00:00:00.000+01:00
done_at: none
independent: yes
dependencies: none
---

# E Portfolio MVP Plan

## Open Questions

- Question: Is the first customer model single organisation or multi-tenant?
  Recommended answer: Build multi-tenant tables now with one default organisation in seed data.
  Why it matters: It avoids rewriting permissions, programmes, portfolios, and invitations later.

Single organization. If another customer we use a fresh new database.

- Question: Should ARCP and 360 feedback be complete in MVP?
  Recommended answer: Implement thin, useful versions: review panels, decisions, assessor invitations, and forms; defer advanced anonymity and bulk review operations.
  Why it matters: These workflows are core to the reference product, but full institutional depth can consume the whole MVP.

- Question: Should Codex run as one huge long goal or many scripted runs?
  Recommended answer: Use one master plan, then execute small numbered plan slices with a persistent state file and validation after each slice.
  Why it matters: Five-hour session limits become normal handoff points, not failures.

## Goal

Build a basic useful e-portfolio platform from scratch with:

- TanStack Start web app in `app/web`.
- Hono API in `app/api`.
- pg-boss worker in `app/worker`.
- PostgreSQL + Drizzle in `package/db`.
- Feature modules in `package/feature`.
- Design-system primitives only in `package/ui`.

The MVP should cover the essential PortfolioBuilder-like workflows: programme-based portfolios, evidence/activity logging, template forms, competency frameworks, PDP goals, assessment/appraisal forms, basic ARCP review, file uploads, audit, permissions, email notifications, background jobs, and a small AI assist layer.

## Reference Product Evidence

PortfolioBuilder describes itself as a cloud evidence-based portfolio. Users can be assigned to programmes of work and construct portfolio types. A programme can contain assessment and appraisal tools, activity templates, competency frameworks, and a personal development plan. Activities can be mapped to competencies, uploaded as files or free text, and used for ARCP-style review.

Bettison's company page adds the practical workflow list: workplace-based assessments, confidential 360 peer assessments, appraisals and reviews, dynamic learning plans linked to competencies, document uploads, tagging, framework coverage views, follow-up activities, and online ARCP management.

Sources:

- https://portfoliobuilder.eu/about
- https://www.bettison.org/
- https://stackshare.io/bettison-org-limited/portfoliobuilder was blocked by StackShare with 403 during planning; only the search snippet was visible, saying PortfolioBuilder provides a repository service for collecting evidence mapped to competency frameworks.

## Tech Constraints

Use only this stack unless a future plan explicitly changes it:

- TypeScript.
- Vite.
- TanStack Start for `app/web`.
- Hono for `app/api`.
- PostgreSQL.
- Drizzle ORM and Drizzle migrations only.
- pg-boss for jobs.
- Vercel AI SDK for AI assist.
- No Prisma.
- No extra queue, API, auth, form, or UI framework unless a later plan proves the need.
Actually, include open API, and better auth, use shadcn UI consistently. Use playwright for e2e test. Use vitest.  Use dependency-cruiser especially for vertical slides relationship. Like type or call contract , then db or repo, then service folder about logic. Like strict flow where it can apply.  Test and ui folder in each slice as well.

Include mcp support for multiple essential features.

Feature slices use `types`, `repo`, `service`, `ui`, and `tests`. API, web route, and worker adapters live in the app shells.


## Repository Shape

```txt
app/
  web/
    src/
      routes/
      app/
      auth/
      route-registration.ts
  api/
    src/
      index.ts
      api-v1.ts
      openapi.ts
      webhooks.ts
  worker/
    src/
      index.ts
      jobs.ts
      shutdown.ts
package/
  db/
    src/
      schema.ts
      client.ts
      transactions.ts
      seed.ts
      test-helpers.ts
    drizzle/
  feature/
    src/
      evidence/
        types/
        repo/
        service/
        ui/
        tests/
      curriculum/
        types/
        repo/
        service/
        ui/
        tests/
      assessment/
        types/
        repo/
        service/
        ui/
        tests/
      arcp/
        types/
        repo/
        service/
        ui/
        tests/
      integration/
        types/
        repo/
        service/
        ui/
        tests/
      ai-assist/
        types/
        repo/
        service/
        ui/
        tests/
      shared/
        auth/
        audit/
        permissions/
        storage/
        email/
        ai/
        events/
        errors/
        config/
  ui/
    src/
      primitives/
```

## Domain Model

Core tables for MVP:

- `organisations`: tenant boundary.
- `users`: identity profile.
- `memberships`: user role inside organisation.
- `programmes`: portfolio programme such as specialty, course, or training route.
- `programme_members`: enrolment into a programme.
- `portfolios`: one user portfolio per programme enrolment.
- `competency_frameworks`: curriculum/framework root.
- `competencies`: hierarchical framework items.
- `activity_templates`: proforma definitions for activities/forms.
- `activities`: evidence entries, reflections, logs, uploads, case logs.
- `activity_files`: uploaded file metadata.
- `activity_competency_links`: evidence to competency mapping.
- `pdp_goals`: personal development goals.
- `pdp_goal_competency_links`: goals to competency mapping.
- `assessments`: submitted or requested assessment/appraisal instances.
- `assessment_responses`: structured answers.
- `assessment_requests`: assessor/appraiser invitations.
- `arcp_reviews`: review panel/review period.
- `arcp_review_items`: evidence selected for review.
- `arcp_decisions`: outcome, conditions, notes.
- `audit_log`: immutable user/system events.
- `outbox_events`: durable events for worker delivery.
- `job_runs`: optional job observability.

Keep schemas boring. Use `jsonb` for template response payloads in MVP. Promote hot fields to columns only when queries need them.

## Feature Modules

### Evidence

MVP:

- Create/edit/archive evidence activities.
- Attach files through storage adapter.
- Use activity templates for structured proformas.
- Tag/categorise activities.
- Link activities to competencies.
- Add follow-up activity relationship.
- Dashboard list with filters: programme, type, tag, competency, review status.

Defer:

- Rich document editing.
- Versioned evidence snapshots beyond audit log.
- Bulk import.

### Curriculum

MVP:

- Admin creates programme.
- Admin creates/imports simple competency framework tree.
- Learner sees framework coverage.
- Evidence and PDP goals can map to competencies.

Defer:

- Complex curriculum version migration.
- External curriculum sync.

### Assessment

MVP:

- Admin defines assessment template.
- Learner requests assessment from assessor by email.
- Assessor opens secure token link and submits form.
- Learner and reviewer can see submitted assessment.
- Basic appraisal form uses same template engine.

Defer:

- Full anonymous 360 feedback aggregation.
- Complex assessor identity verification.

### ARCP

MVP:

- Reviewer creates review for portfolio.
- Reviewer sees evidence, assessment summary, competency coverage, PDP goals.
- Reviewer records outcome and notes.
- Learner sees final decision.

Defer:

- Full panel scheduling.
- Appeals workflow.
- Institution-specific ARCP outcome catalogues.

### Integration

MVP:

- Webhook root in `app/api`.
- Signed inbound webhook helper.
- Outbox event dispatch pattern.
- Events for activity created, assessment requested/submitted, review completed.

Defer:

- Public API keys and OAuth client app.

### AI Assist

MVP:

- Vercel AI SDK wrapper.
- Summarise portfolio evidence against competencies.
- Draft reflection from activity notes.
- Suggest gaps in competency coverage.
- Require explicit user action before saving AI output.

Defer:

- Autonomous evidence creation.
- Fine-tuning or vector search.

## Shared Modules

- `auth`: session boundary, current user, membership lookup. Keep implementation swappable, but do not build a generic auth framework.
- `permissions`: simple role checks: owner, assessor, reviewer, admin.
- `audit`: append-only audit helper used by service mutations.
- `storage`: local filesystem adapter first, S3-compatible adapter later.
- `email`: console/dev adapter first, provider adapter later.
- `ai`: Vercel AI SDK client wrapper and prompt helpers.
- `events`: outbox insert/read/mark-dispatched helpers.
- `errors`: shared typed error shape for API and web.
- `config`: env parsing and defaults.

## Web App Routes

Initial route map:

- `/login`
- `/register`
- `/app`
- `/app/portfolios`
- `/app/portfolios/$portfolioId`
- `/app/portfolios/$portfolioId/evidence`
- `/app/portfolios/$portfolioId/evidence/new`
- `/app/portfolios/$portfolioId/evidence/$activityId`
- `/app/portfolios/$portfolioId/curriculum`
- `/app/portfolios/$portfolioId/pdp`
- `/app/portfolios/$portfolioId/assessments`
- `/app/portfolios/$portfolioId/arcp`
- `/app/admin/programmes`
- `/app/admin/templates`
- `/app/admin/frameworks`

Web shell responsibilities:

- App layout.
- Auth boundary.
- Route registration.
- Import feature-specific UI from `package/feature`.
- Keep route registration in `app/web`.
- Keep reusable primitives only in `package/ui`.

## API Surface

Register under `/api/v1`:

- `GET /health`
- `GET /me`
- `GET /portfolios`
- `GET /portfolios/:id`
- `GET /portfolios/:id/activities`
- `POST /portfolios/:id/activities`
- `PATCH /activities/:id`
- `POST /activities/:id/files`
- `POST /activities/:id/competencies`
- `GET /portfolios/:id/framework-coverage`
- `GET /portfolios/:id/pdp-goals`
- `POST /portfolios/:id/pdp-goals`
- `POST /assessment-requests`
- `POST /assessment-requests/:token/submit`
- `GET /portfolios/:id/assessments`
- `POST /arcp-reviews`
- `PATCH /arcp-reviews/:id/decision`
- `POST /ai/portfolio-summary`
- `POST /ai/reflection-draft`
- `POST /webhooks/:source`

Generate OpenAPI docs from the Hono route definitions or a thin local route registry. Do not build a separate API description by hand.

## Worker Jobs

pg-boss queues:

- `email.send`
- `assessment.request-expiry-reminder`
- `portfolio.coverage-recalculate`
- `audit.outbox-dispatch`
- `ai.summary-generate`

Worker shell:

- Register thin job adapters in `app/worker`.
- Put job logic in feature services.
- Start queues.
- Handle SIGINT/SIGTERM.
- Mark job failures with enough context.

## MVP Build Phases

### Phase 0 - Repo Baseline

- [ ] Create pnpm workspace.
- [ ] Add root TypeScript, lint, format, test, and build scripts.
- [ ] Add app/package boundaries.
- [ ] Add shared env loading.
- [ ] Add minimal CI-equivalent local command.

Validation:

- [ ] `pnpm install`
- [ ] `pnpm typecheck`
- [ ] `pnpm test`
- [ ] `pnpm build`

### Phase 1 - Database Foundation

- [ ] Add `package/db` with Drizzle config.
- [ ] Create PostgreSQL schema for core MVP tables.
- [ ] Add migrations.
- [ ] Add typed DB client.
- [ ] Add transaction helper.
- [ ] Add seed data: one organisation, admin, learner, assessor, reviewer, programme, framework, templates, sample portfolio.
- [ ] Add test DB helper.

Validation:

- [ ] `pnpm db:generate`
- [ ] `pnpm db:migrate`
- [ ] `pnpm db:seed`
- [ ] One DB smoke test creates portfolio evidence in a transaction.

### Phase 2 - Platform Shared Services

- [ ] Add auth/session boundary.
- [ ] Add permission helper.
- [ ] Add audit helper.
- [ ] Add error shape.
- [ ] Add event outbox helper.
- [ ] Add local storage adapter.
- [ ] Add console email adapter.

Validation:

- [ ] Unit smoke tests for permissions and audit insert.
- [ ] Typecheck all shared modules.

### Phase 3 - API Shell

- [ ] Add Hono app.
- [ ] Register `/api/v1`.
- [ ] Add `/health`.
- [ ] Add auth middleware.
- [ ] Add OpenAPI route registration.
- [ ] Add webhook root.
- [ ] Wire feature API registration pattern.

Validation:

- [ ] API smoke test for `/health`.
- [ ] OpenAPI JSON generated and includes registered routes.

### Phase 4 - Web Shell

- [ ] Add TanStack Start app.
- [ ] Add app layout.
- [ ] Add login/register screens.
- [ ] Add auth boundary.
- [ ] Add route registration pattern.
- [ ] Add primitive UI package.

Validation:

- [ ] `pnpm dev:web` runs.
- [ ] Playwright or minimal browser smoke reaches `/login` and protected `/app` redirects when unauthenticated.

### Phase 5 - Evidence + Curriculum

- [ ] Implement evidence types.
- [ ] Implement evidence service functions.
- [ ] Implement evidence API routes.
- [ ] Implement evidence web screens.
- [ ] Implement file metadata flow.
- [ ] Implement competency framework tree.
- [ ] Implement evidence-to-competency mapping.
- [ ] Implement coverage view.

Validation:

- [ ] Learner creates activity.
- [ ] Learner attaches file metadata.
- [ ] Learner maps activity to competency.
- [ ] Coverage view updates.

### Phase 6 - PDP

- [ ] Add PDP goal CRUD.
- [ ] Link goals to competencies.
- [ ] Show goals on portfolio dashboard.
- [ ] Add follow-up activity link from a goal.

Validation:

- [ ] Learner creates goal and links it to competency.
- [ ] Goal appears in portfolio and coverage context.

### Phase 7 - Assessment/Appraisal

- [ ] Add assessment template types.
- [ ] Add assessment request flow.
- [ ] Add assessor token submission page/API.
- [ ] Send email job for request.
- [ ] Show assessment results on portfolio.

Validation:

- [ ] Learner requests assessment.
- [ ] Worker emits email through console adapter.
- [ ] Assessor submits token form.
- [ ] Result appears in portfolio.

### Phase 8 - ARCP Review

- [ ] Add review creation.
- [ ] Add reviewer dashboard for portfolio.
- [ ] Show evidence, assessment summary, coverage, PDP.
- [ ] Record decision and notes.
- [ ] Lock completed review from casual edits.

Validation:

- [ ] Reviewer completes review.
- [ ] Learner sees outcome.
- [ ] Audit log records review completion.

### Phase 9 - Worker + Events

- [ ] Add pg-boss shell.
- [ ] Register feature jobs.
- [ ] Add graceful shutdown.
- [ ] Add outbox dispatch.
- [ ] Add coverage recalculation job.
- [ ] Add assessment reminder job.

Validation:

- [ ] Worker starts and stops cleanly.
- [ ] Job smoke test processes one queued email.

### Phase 10 - AI Assist

- [ ] Add Vercel AI SDK wrapper.
- [ ] Add AI portfolio summary endpoint.
- [ ] Add reflection draft endpoint.
- [ ] Add web buttons for explicit AI draft actions.
- [ ] Add audit log entries for AI usage.

Validation:

- [ ] Mock model test returns portfolio summary.
- [ ] User can accept or discard draft before saving.

### Phase 11 - MVP Hardening

- [ ] Add empty/error/loading states.
- [ ] Add basic accessibility checks for forms and navigation.
- [ ] Add permission tests around portfolio access.
- [ ] Add seed reset command.
- [ ] Add README with local setup.
- [ ] Add deployment notes.

Validation:

- [ ] Fresh clone setup works from README.
- [ ] `pnpm validate` runs typecheck, tests, build, migration check.

## Long-Running Coding Workflow

Do not rely on one five-hour Codex goal to finish the MVP. Use a resumable plan loop.

### Persistent Files To Create In Repo

- `doc/plan/e-portfolio-master.md`: copy or link this master plan.
- `doc/plan/slices/000-phase-0-baseline.md`: one slice per implementation phase.
- `doc/plan/STATE.md`: current slice, last commit, last validation result, next command.
- `doc/plan/DECISIONS.md`: short ADR-style decisions.
- `doc/plan/VALIDATION.md`: exact validation commands and expected results.

### Slice Size

Each slice should fit in 30-120 minutes and end with validation. If a slice looks larger, split it. Avoid creating 50 plans upfront. Create the next 3-5 slices, execute them, then re-plan from the real code.

Good slice examples:

- `000 repo baseline`
- `001 db schema and seed`
- `002 auth and permissions`
- `003 API shell`
- `004 web shell`
- `005 evidence CRUD`
- `006 curriculum coverage`
- `007 PDP goals`
- `008 assessment request flow`
- `009 ARCP review`
- `010 worker jobs`
- `011 AI assist`
- `012 hardening`

### Session Loop

Use this loop for every Codex/Ralph run:

1. Read `doc/plan/STATE.md`.
2. Read the current slice plan.
3. Inspect the files touched by that slice.
4. Implement only that slice.
5. Run the slice validation.
6. Fix failures inside the slice scope.
7. Commit with a message naming the slice.
8. Update `STATE.md` with commit hash, validation result, and next slice.
9. Stop if near time limit or if validation is red for a reason that needs a human decision.

### Resume After Five-Hour Limit

Start a new session with:

```txt
Continue the e-portfolio MVP from doc/plan/STATE.md. Execute the current slice only. Run validation, commit, and update STATE.md. Do not re-plan the whole project unless STATE.md says blocked.
```

This works better than a single forever goal because the repo itself carries state. The next session does not need memory of the last session.

### Automation Option

A simple runner can start Codex/Ralph repeatedly with the resume prompt, but keep it conservative:

- One slice per run.
- Hard timeout per run.
- Stop on validation failure after one retry.
- Stop on uncommitted changes at run start.
- Stop if `STATE.md` says blocked.
- Never auto-merge or force-reset.

Pseudo-flow:

```txt
while STATE.status != done:
  ensure git clean
  run agent with resume prompt and timeout
  if validation failed: retry once
  if still failed: stop and report
  ensure commit exists
  continue
```

### Validation Contract

Use one root command once available:

```bash
pnpm validate
```

It should run:

- install lockfile check when in CI.
- typecheck.
- lint/format check if configured.
- unit tests.
- build.
- migration check.
- minimal smoke tests for API/web/worker once those app exist.

Until `pnpm validate` exists, each slice must list exact commands.

## Guardrails

- Keep feature ownership inside `package/feature/src/*`.
- Keep app shells thin: app folders register route/job/layout adapters, feature services contain behavior.
- Use Drizzle only for database access.
- Prefer database constraints over app-only integrity checks.
- Add a test only where it catches real behavior: permissions, service mutations, DB transactions, queue jobs, and route smoke tests.
- Do not implement advanced institutional workflows before the thin end-to-end MVP works.
- Do not add extra dependencies for UI widgets, queues, validation, or auth unless a slice proves the gap.

## Definition Of MVP Done

- A learner can register/login.
- Admin can create or seed a programme, framework, and templates.
- Learner has a portfolio for a programme.
- Learner can create evidence, upload file metadata, tag it, and map it to competencies.
- Learner can create PDP goals linked to competencies.
- Learner can request an assessment/appraisal.
- Assessor can submit a requested form.
- Reviewer can perform a basic ARCP review and record a decision.
- Portfolio dashboard shows evidence, PDP, assessments, review status, and competency coverage.
- Worker processes email and recalculation jobs.
- AI assist can draft a reflection and summarize portfolio gaps, with user approval before saving.
- `pnpm validate` passes from a fresh checkout after setup.

## First Coding Prompt

Use this when ready to start implementation:

```txt
Implement Phase 0 of doc/plan/e-portfolio-master.md for the e-portfolio MVP. Create only the repo baseline: pnpm workspace, package boundaries, root scripts, TypeScript config, and placeholder package/app needed by later phases. No product features yet. Add the smallest validation command available and update doc/plan/STATE.md with the result.
```
