status: done
created_at: 2026-07-01T15:08:46+01:00
updated_at: 2026-07-01T15:55:58+01:00
done_at: 2026-07-01T15:55:58+01:00
independent: yes
dependencies: none

# Knowledge Base Plan

## Open Questions

- None.

## Goal

Make the knowledge base a real starting point for users and agents. It should distinguish general e-portfolio domain knowledge, app model knowledge, codebase knowledge, and workflow knowledge.

## Evidence

- Current files exist under `knowledge/`, but they are thin:
  - `knowledge/README.md`
  - `knowledge/e-portfolio/model/glossary.md`
  - `knowledge/e-portfolio/codebase/architecture.md`
  - `knowledge/e-portfolio/workflows/slice-workflow.md`
- The glossary delegates to `UBIQUITOUS_LANGUAGE.md` instead of carrying enough model context locally.
- There are no feature knowledge pages explaining what each feature is for.

## Scope

- Expand the knowledge tree:
  - `knowledge/e-portfolio/general/` for general e-portfolio concepts.
  - `knowledge/e-portfolio/model/` for app domain model and glossary.
  - `knowledge/e-portfolio/features/` for feature overview pages.
  - `knowledge/e-portfolio/codebase/` for architecture and module conventions.
  - `knowledge/e-portfolio/workflows/` for build/demo/seed/review workflows.
- Add one feature page per top-level feature:
  - identity, organisation, curriculum, evidence, assessment, supervision, MSF, ARCP, compliance, reporting, AI assist, integration, platform.
- Add frontmatter consistently with `knowledge/README.md`.
- Link knowledge pages from `AGENTS.md` and `doc/architecture.md`.

## Non-Goals

- Do not duplicate full implementation docs.
- Do not invent domain rules not present in the codebase or glossary.
- Do not build RAG automation until the markdown content is useful.

## Implementation Tasks

- Rewrite `knowledge/README.md` as the starting map.
- Expand `knowledge/e-portfolio/model/glossary.md` with the most important model terms from `UBIQUITOUS_LANGUAGE.md`.
- Add `knowledge/e-portfolio/features/<feature>.md` files with purpose, owned concepts, main workflows, routes/APIs, and seed expectations.
- Add `knowledge/e-portfolio/workflows/demo-review.md` for how to click through the app.
- Update `doc/architecture.md` to point maintainers to the knowledge index.

## Guardrails

- Knowledge pages should be short, factual, and maintained with the code.
- Feature pages should name owned concepts, not implementation trivia.
- Any new feature slice that changes user-facing behavior must update its feature knowledge page.

## Verification

- `find knowledge -type f | sort`
- `pnpm validate`
