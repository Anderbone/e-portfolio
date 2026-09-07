---
title: Assessment Feature
description: WPBA and form submission knowledge.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-02T13:44:00.000+01:00
group: Features
order: 140
knowledge_type: e_portfolio_feature
audience: maintainer
stability: draft
source_of_truth: package/feature/src/assessment
last_verified_at: "2026-07-02"
rag_include: true
rag_namespace: e_portfolio_features
---

# Assessment

- Purpose: manage WPBA request, external assessor token, submitted answers, signatures, reminders, and case links.
- Owned concepts: Assessment Type, Assessment Request, Assessment Response, Form Submission, Form Answer, Form Signature.
- Main workflows: learner requests WPBA, assessor submits, locked evidence is generated, reminders/events are recorded, and form catalogue/mapping rows render human-readable template, role, rule, HLO, assessment type status, mapping-source, mapped-by, catalogue, boolean, and title-case metadata labels.
- Routes/APIs: trainee assessments, external assessment submit route, form template catalogue.
- Seed expectations: one submitted CBD-style WPBA linked to a case-log activity.
