---
title: Identity Feature
description: User identity and profile knowledge for the e-portfolio app.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-02T07:38:00.000+01:00
group: Features
order: 100
knowledge_type: e_portfolio_feature
audience: maintainer
stability: draft
source_of_truth: package/feature/src/identity
last_verified_at: "2026-07-02"
rag_include: true
rag_namespace: e_portfolio_features
---

# Identity

- Purpose: expose user profiles, identifiers, professional registrations, and role-facing identity context.
- Owned concepts: User, User Identifier, Professional Registration.
- Main workflows: profile lookup, registration verification display, role identity in queues and dashboards, and admin governance rows with human-readable user, permission, scope, source, status, and audit evidence labels.
- Routes/APIs: identity-backed data appears across role pages and admin governance surfaces.
- Seed expectations: demo users exist for learner, supervisor, reviewer, admin, and integration service account.
