---
title: Codebase Architecture
description: Agent-facing architecture notes for the e-portfolio MVP.
created_at: 2026-06-29T00:00:00.000+01:00
updated_at: 2026-06-29T00:00:00.000+01:00
group: Codebase
order: 100
knowledge_type: e_portfolio_codebase
audience: maintainer
stability: draft
source_of_truth: doc/architecture.md
last_verified_at: "2026-06-29"
rag_include: true
rag_namespace: e_portfolio
---

# Codebase Architecture

- `app/*` folders are shells and adapters.
- `package/feature` owns feature behavior.
- Feature `repo` folders own Drizzle-facing DB access.
- Shared services live in `package/feature/src/shared`.
- Reusable UI primitives live in `package/ui`.
- Run `pnpm validate` before handoff.

See `doc/architecture.md` for the full architecture note.
