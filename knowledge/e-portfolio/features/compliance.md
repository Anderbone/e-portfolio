---
title: Compliance Feature
description: Compliance passport, exams, evidence, imports, and exports knowledge.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-02T14:27:00.000+01:00
group: Features
order: 180
knowledge_type: e_portfolio_feature
audience: maintainer
stability: draft
source_of_truth: package/feature/src/compliance
last_verified_at: "2026-07-02"
rag_include: true
rag_namespace: e_portfolio_features
---

# Compliance

- Purpose: track readiness, mandatory evidence, certificates, exams, training time, imports, exports, and retention with readable operational status.
- Owned concepts: Compliance Passport, Mandatory Evidence Item, Certification Record, Exam Result, Training Time Record, Import Batch, Export Job.
- Main workflows: import and review exam results, verify certificates, review mandatory evidence definitions and certificates, review compliance passport status, record and review training time, request/complete exports, manage import lifecycle, mapping template state, migration mode, retention policy state, archive jobs, and data-access audit review. Compliance readiness, exam result score/source metadata, certificate provider/expiry metadata, redaction state, import template rows, import error row numbers, retention schedules, export job rows, attachment/audit inclusion metadata, data-access security occurred/client/source metadata, and completion feedback should show readable statuses, export types, resources, and actors rather than raw keys.
- Routes/APIs: compliance passport, ARCP readiness, admin imports/exports/retention/migration.
- Seed expectations: one certificate, one exam result, one training-time record, one import, and one export artifact.
