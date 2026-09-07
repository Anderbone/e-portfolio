---
title: Demo Review Workflow
description: How to review the seeded e-portfolio demo without first clicking every action button.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-01T00:00:00.000+01:00
group: Workflows
order: 110
knowledge_type: e_portfolio_workflow
audience: maintainer
stability: draft
source_of_truth: package/db/src/seed-data.ts
last_verified_at: "2026-07-01"
rag_include: true
rag_namespace: e_portfolio
---

# Demo Review Workflow

1. Start at `/app/demo-guide`.
2. Use `Populate review state` when a fresh in-memory demo session needs representative WPBA, supervision, MSF, ARCP, AI, export, integration, and MCP state.
3. Use the Demo Guide reset control if previous review clicks have polluted the in-memory runtime state.
4. Use the build status panel as a pointer to `doc/plan/STATE.md` and `doc/plan/REVIEW_FEEDBACK.md`; do not hardcode slice ids into the Demo Guide.
5. Open the trainee portfolio, evidence timeline, PDP, assessments, supervision, MSF, patient feedback, compliance, and ARCP outcome pages.
6. Open reviewer/admin pages for ARCP readiness, evidence package, imports, exports, AI governance, hospital import, MCP approval, notifications, and tasks.
7. Use action buttons only to prove transitions; the seed should already provide non-empty examples.
8. Confirm patient-facing/public-token pages use de-identified content only.

If a visible page starts empty after seeding, update `package/db/src/seed-data.ts` or the feature knowledge page that owns that workflow.
