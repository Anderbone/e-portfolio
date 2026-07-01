# 262 AI Audit Resource Context Governance

Goal: Expose AI audit event resource identifiers in governance rows.

Scope:
- Ensure AI audit event governance rows expose the audited resource id.
- Render audit event resource id details on the existing AI governance page.
- Add API/browser smoke coverage for AI run, accept, and reject resource identifiers.

Out of scope:
- New audit event types.
- Request id, IP address, user agent, or retention workflows.
- Prompt/body disclosure.

Validation: pnpm validate
