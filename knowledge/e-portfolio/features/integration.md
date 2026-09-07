---
title: Integration Feature
description: Integration, hospital transfer, and MCP approval knowledge.
created_at: 2026-07-01T00:00:00.000+01:00
updated_at: 2026-07-02T15:15:00.000+01:00
group: Features
order: 210
knowledge_type: e_portfolio_feature
audience: maintainer
stability: draft
source_of_truth: package/feature/src/integration
last_verified_at: "2026-07-02"
rag_include: true
rag_namespace: e_portfolio_features
---

# Integration

- Purpose: manage external connections, data sharing agreements, de-identified hospital case transfer, provenance, and MCP human approval.
- Owned concepts: Integration Connection, Data Sharing Agreement, Case Transfer Request, Deidentified Case Summary, Provenance Record, MCP Client, MCP Tool Permission, MCP Session, MCP Invocation, MCP Approval Request.
- Main workflows: create and renew data sharing agreements, manage service accounts, external identity links, integration connections, SMART launches, FHIR source references, LMS attendance imports, HR placement imports, imported case review, request transfer, approve de-identified summary, import activity, record labelled provenance, audit sync/provenance/security findings, manage MCP clients and tool permissions, and gate high-risk MCP tool calls. Browser integration rows should show readable external identifier, external event ID, target resource ID, summary, protocol, base-URL, resource-type, external-resource-hash, resource-version, provenance-resource, source-system, placement-dates, LTFT, effective-from/effective-to, session-date, launch-context, source-reference-hash, scope, owner, sync-count, hospital sync-count, MCP scope-id, security actor/source, and agreement review actor labels.
- Routes/APIs: hospital import page, MCP approval views, integration governance audit, data lineage dashboard.
- Seed expectations: one imported de-identified case and one pending or approved MCP invocation.
