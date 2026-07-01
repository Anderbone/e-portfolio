---
title: Slice Workflow
description: How agents should execute one e-portfolio implementation slice.
created_at: 2026-06-29T00:00:00.000+01:00
updated_at: 2026-06-29T00:00:00.000+01:00
group: Workflows
order: 100
knowledge_type: e_portfolio_workflow
audience: maintainer
stability: draft
source_of_truth: doc/plan/STATE.md
last_verified_at: "2026-06-29"
rag_include: true
rag_namespace: e_portfolio
---

# Slice Workflow

1. Read `doc/plan/STATE.md`.
2. Read the current slice under `doc/plan/slices/`.
3. Inspect the files touched by that slice.
4. Implement only that slice.
5. Run `pnpm validate`.
6. Do a product pass and record feedback in `doc/plan/STATE.md`.
7. Update `doc/plan/STATE.md` with the next resume command.

Do not re-plan the whole MVP unless the state file says blocked.
