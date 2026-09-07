---
title: AI Assist Feature
description: AI governance, suggestions, model runs, and review knowledge.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-02T13:33:00.000+01:00
group: Features
order: 200
knowledge_type: e_portfolio_feature
audience: maintainer
stability: draft
source_of_truth: package/feature/src/ai-assist
last_verified_at: "2026-07-02"
rag_include: true
rag_namespace: e_portfolio_features
---

# AI Assist

- Purpose: produce governed AI suggestions with model-run metadata, review lifecycle, and audit context.
- Owned concepts: AI Policy, AI Model Profile, AI Prompt Template, AI Job, AI Model Run, AI Suggestion.
- Main workflows: generate mapping/redaction/quality suggestions, review, edit, or accept them, expose labelled suggestion type/status/label/confidence/reviewer/timestamp, audit action/resource/actor/timestamp and read resource/reason/actor/timestamp, feedback source, PDP objective, certificate provider/expiry, form pre-fill field/source, crosswalk mapping/version, admin-report query plan/source, case-log redaction action/source, supervisor-summary PDP item/source, review decision/rationale, edit state/rationale/original summary, suggestion-summary citation/source, gap-summary readiness counts, evidence-summary type/status/citation/source/reviewer/rationale/timestamp, redaction type/severity/status/replacement/activity/reviewer/timestamp, usage purpose/tokens/cost/billing/user, policy, prompt key, prompt purpose, job purpose/status/resource/requester, model-run provider/model/prompt version/telemetry/hash/created timestamp, model profile, billing, reviewer, provider, region, timestamp, reason, client IP, user agent, portfolio/organisation/request/resource IDs, hash, citation, before/after payload snapshot, and policy metadata rows.
- Routes/APIs: AI governance, activity AI check, suggested mappings with labelled suggestion/review metadata, AI usage, prompt versions.
- Seed expectations: one completed mapping suggestion linked to existing portfolio evidence.
