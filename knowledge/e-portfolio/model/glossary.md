---
title: Ubiquitous Language
description: E-portfolio model glossary for agents and maintainers.
created_at: 2026-06-29T00:00:00.000+01:00
updated_at: 2026-07-01T00:00:00.000+01:00
group: E-Portfolio Model
order: 100
knowledge_type: e_portfolio_model
audience: maintainer
stability: draft_model
source_of_truth: UBIQUITOUS_LANGUAGE.md
last_verified_at: "2026-07-01"
rag_include: true
rag_namespace: e_portfolio_model
---

# Model Glossary

`UBIQUITOUS_LANGUAGE.md` is the source for canonical names. This page carries the short model context agents need most often.

## People

- **User**: authenticated identity.
- **Learner**: user building a portfolio for a programme. The demo UI still uses "trainee" in places.
- **Assessor**: invited person who submits an assessment or appraisal form.
- **Reviewer**: ARCP portfolio reviewer or panel member.
- **Admin**: user configuring programmes, templates, memberships, imports, and governance.

## Portfolio Model

- **Organisation**: deployment and governance boundary for users, programmes, and data.
- **Programme**: training route or specialty with curriculum and portfolio expectations.
- **Programme Member**: user's enrolment or role assignment inside a programme.
- **Portfolio**: learner evidence record for one programme enrolment.
- **Placement**: training post or rotation attached to a portfolio period.
- **Review Period**: bounded period used for supervision, ARCP, coverage, and reporting.

## Evidence And Curriculum

- **Activity**: saved portfolio entry for evidence, reflection, work, assessment output, or imported case content.
- **Activity File**: file metadata attached to an activity; bytes live behind storage providers.
- **Competency Framework**: curriculum or capability model.
- **Competency**: one node inside a framework.
- **Coverage**: read model showing mapped activity, goal, or assessment evidence against competencies.
- **PDP Goal**: learner-owned development goal with actions, evidence links, mappings, and reviews.

## Assessment And Review

- **Assessment Request**: invitation for an assessor to complete a template for a learner.
- **Assessment Response**: submitted answers and signatures for an assessment request.
- **Supervisor Report**: educational supervisor review form and generated evidence.
- **MSF Cycle**: multi-source feedback collection; patient feedback is represented as an MSF type.
- **ARCP Review**: reviewer-led portfolio review for a period.
- **ARCP Decision**: recorded outcome, recommendations, signoff, release, acknowledgement, and follow-up.

## Governance And Operations

- **Compliance Passport**: read model of mandatory evidence, certificates, exams, and training time.
- **Audit Event**: durable record of user or system actions.
- **Workflow Event**: trigger record used by workflow rules and tasks.
- **Task**: assigned work item linked to a workflow resource.
- **AI Suggestion**: human-reviewable output from an AI job/model run.
- **MCP Approval Request**: human approval gate for high-risk tool invocation.
- **Provenance Record**: source lineage for imported or transferred records.

## How Agents Should Use This

- Use canonical terms from `UBIQUITOUS_LANGUAGE.md` when naming domain concepts, APIs, database tables, route labels, and plan slices.
- If user notes use an alias, translate it to the canonical term in new files.
- Add new terms to `UBIQUITOUS_LANGUAGE.md` first, then update this page if the knowledge routing changes.
