---
title: Supervision Feature
description: Educational supervision, meetings, reports, and actions knowledge.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-02T06:40:25.000+01:00
group: Features
order: 150
knowledge_type: e_portfolio_feature
audience: maintainer
stability: draft
source_of_truth: package/feature/src/supervision
last_verified_at: "2026-07-02"
rag_include: true
rag_namespace: e_portfolio_features
---

# Supervision

- Purpose: support educational supervision requests, meetings, reports, and follow-up actions.
- Owned concepts: Review Request, Supervision Meeting, Supervision Action, Supervisor Report.
- Main workflows: request ESR, nominate/accept/change/end supervisor relationships, record meeting, submit report, create linked action/PDP follow-up, and render supervision rows with human-readable review type acronyms, role, event, report, form-submission, status, and title-case detail metadata labels.
- Routes/APIs: trainee supervision page, trainee supervision detail page, supervisor work queues, Supervisor MSF/reports routes, `/api/v1/portfolios/:id/supervision`, `/api/v1/review-requests/:id/events`, and `/api/v1/supervision-meetings/:id/*`.
- Seed expectations: one submitted review/report flow and one supervision action.
