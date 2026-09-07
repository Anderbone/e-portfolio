# 495 AI Governance Label Polish

## Goal

Make AI policy, suggestion, redaction, usage, job, and audit rows read like governed workflow UI instead of exposing snake_case AI keys.

## Changes

- Format AI suggestion types, job purposes, usage purposes, redaction finding types, policy purposes, prompt statuses, audit actions, resource types, and actor roles with shared labels.
- Preserve domain acronyms such as AI, PHI, PDP, ARCP, and MCP in rendered AI governance rows.
- Keep browser smoke coverage on AI policy, activity AI check, AI governance, dedicated AI usage, prompt versions, and audit rows.

## Validation

- `pnpm validate`
