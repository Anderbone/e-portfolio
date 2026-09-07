---
title: ARCP Feature
description: ARCP scheduling, review, outcome, and follow-up knowledge.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-02T06:53:31.000+01:00
group: Features
order: 170
knowledge_type: e_portfolio_feature
audience: maintainer
stability: draft
source_of_truth: package/feature/src/arcp
last_verified_at: "2026-07-02"
rag_include: true
rag_namespace: e_portfolio_features
---

# ARCP

- Purpose: manage review events, reviewer access, evidence packages, outcome forms, signoff/release, acknowledgement, appeals, and action items.
- Owned concepts: ARCP Review, ARCP Evidence Package, ARCP Outcome, ARCP Signoff, ARCP Acknowledgement, ARCP Appeal, ARCP Action Item.
- Main workflows: schedule review, grant access, freeze package, submit/sign/release outcome, learner acknowledges or appeals. Browser ARCP rows should show human-readable readiness, reviewer, actor, access status, package status, preparation check, note visibility, appeal, action-item due dates, signoff/release, outcome labels, and title-case detail/outcome metadata prefixes rather than raw internal keys, lower-case metadata labels, or boolean text.
- Routes/APIs: reviewer ARCP pages, trainee outcome/appeal pages, admin scheduling and access pages, plus `/app/arcp/details` for consolidated ARCP review detail. The ARCP hub model also links detail, readiness, evidence package, reviewer notes, preparation checks, profile prompts, outcome form, action items, schedule, assignments, access windows, and appeals from the overview.
- Seed expectations: one released and acknowledged outcome with review package and follow-up context.
