---
title: Evidence Feature
description: Portfolio evidence and PDP knowledge.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-02T14:49:00.000+01:00
group: Features
order: 130
knowledge_type: e_portfolio_feature
audience: maintainer
stability: draft
source_of_truth: package/feature/src/evidence
last_verified_at: "2026-07-02"
rag_include: true
rag_namespace: e_portfolio_features
---

# Evidence

- Purpose: record learner portfolio activity, files, comments, mappings, revisions, and PDP goals.
- Owned concepts: Portfolio, Activity, Activity File, Activity Comment, Activity Mapping, PDP Goal, PDP Action.
- Main workflows: create evidence, attach metadata, map to curriculum with human-readable HLO/status/mapping-source/confidence/curriculum-version/mapped-by labels and title-case mapping/coverage prefixes, review PDP progress, render activity timeline, filters, provenance, revision-history, AI-check, and suggested-mapping subject and suggestion rows with readable activity/visibility/redaction/attachment/storage/context/actor/tag/free-text-tag/flag/revision/link/curriculum/suggestion/reviewer/source-system/activity-type/source-reference-hash/recorded labels, title-case timeline/provenance/revision snapshot field prefixes, polished control option and flag labels, and polished status wording, and maintain portfolio/activity/folder/career setup rows with readable lifecycle, lock-status, verifier, and setting-mode labels.
- Routes/APIs: trainee dashboard, learner evidence, portfolio timeline, portfolio curriculum/coverage/reviews, PDP, PDP mappings, assessment form mappings, MSF/ARCP learner views, compliance, training time, imported cases, career history, folder review setup, portfolio settings, portfolio type setup, activity template setup, activity revision/mapping/AI pages, and trainee workflow task/notification pages. The trainee hub model exposes these as portfolio drilldowns without expanding the primary sidebar.
- Seed expectations: several submitted activities, a file attachment record, tags/comments, and one PDP goal with action/review.
