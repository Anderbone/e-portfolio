---
title: MSF Feature
description: Multi-source feedback and patient feedback knowledge.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-02T06:43:51.000+01:00
group: Features
order: 160
knowledge_type: e_portfolio_feature
audience: maintainer
stability: draft
source_of_truth: package/feature/src/msf
last_verified_at: "2026-07-02"
rag_include: true
rag_namespace: e_portfolio_features
---

# MSF

- Purpose: collect anonymised multi-source feedback and patient feedback using cycles, nominations, responses, and released reports.
- Owned concepts: MSF Cycle, Rater Nomination, MSF Response, MSF Report, MSF Release Event.
- Main workflows: open cycle, invite raters, collect minimum responses, release anonymised report, and render MSF/patient feedback rows with human-readable cycle, nomination, status, release, invite, resend delivery, delivery-history, anonymity, and title-case cycle/response metadata labels.
- Routes/APIs: trainee MSF page, MSF detail page, patient feedback pages, feedback reporting dashboards, `/api/v1/portfolios/:id/msf/reports`, `/api/v1/portfolios/:id/msf/detail`, and `/api/v1/msf-reports/:id/release-events`.
- Seed expectations: one released 360 feedback report and one released patient feedback report.
