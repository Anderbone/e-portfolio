# 266 AI Audit Client Metadata Governance

Goal: Expose AI audit event client metadata in governance rows.

Scope:
- Populate IP address and user agent on AI audit event writes where the audit schema supports them.
- Extend AI audit event governance rows with IP address and user agent for runtime and DB-backed paths.
- Render client metadata on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- New audit event types.
- Audit export or retention workflows.
- Full request-context propagation outside AI audit events.

Validation: pnpm validate
