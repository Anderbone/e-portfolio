---
title: Platform Feature
description: Cross-feature workflow, notifications, tasks, and app runtime knowledge.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-02T08:01:00.000+01:00
group: Features
order: 220
knowledge_type: e_portfolio_feature
audience: maintainer
stability: draft
source_of_truth: package/feature/src/platform
last_verified_at: "2026-07-02"
rag_include: true
rag_namespace: e_portfolio_features
---

# Platform

- Purpose: tie feature workflows into role queues, notifications, tasks, reminders, templates, and demo runtime state.
- Owned concepts: Notification, Notification Template, Notification Preference, Workflow Event, Workflow Rule, Task, Work Queue.
- Main workflows: generate reminders, fan out notifications, deliver or digest channels, create tasks from workflow rules, and render workflow result, notification, task, workflow, preference, and template rows with human-readable channel, type, event, status, and title-case channel flag labels.
- Routes/APIs: trainee task centre, notifications, notification preferences, reminders, Admin operations drilldowns, admin notification operations, workflow hub, and role work queues.
- Seed expectations: one notification, one preference, one template, one workflow event/rule, and one open task.
